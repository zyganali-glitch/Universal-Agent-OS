"""
Universal Agent OS — Phase-0 Interview Script

This is a platform-agnostic reference implementation of the Phase-0 consultation
interview. It can be used as-is or adapted for any platform integration.

Usage:
    python phase0_interview.py start
    python phase0_interview.py answer --value "user's answer"
    python phase0_interview.py status

The interview persists state to a JSON file so it survives session restarts.
"""
import argparse
import json
import os
import stat
import tempfile
from datetime import datetime, timezone
from pathlib import Path


ARTIFACT_DIR = Path("run_artifacts")
PHASE0_STATE_PATH = ARTIFACT_DIR / "phase0_contract.json"

# The Phase-0 questions are intentionally platform-agnostic.
# Each question captures a governance decision, not a technical preference.
# Agents should present these in the user's language.
QUESTIONS = [
    {
        "id": "project_idea",
        "question_en": "What do you want to build? Describe your idea in one or two everyday sentences.",
        "question_tr": "Ne yapmak istiyorsun? Fikrini gunluk dille bir veya iki cumleyle anlat.",
        "example": "Example: A simple system to match lost pets with their owners in the neighborhood.",
        "default": "If you are not sure yet, just describe the problem you want to solve.",
    },
    {
        "id": "target_users",
        "question_en": "Who will use this the most?",
        "question_tr": "Bunu en cok kim kullanacak?",
        "example": "Example: small business owners, students, or only company employees.",
        "default": "If unsure, I recommend starting with one clear user group for the first version.",
    },
    {
        "id": "usage_place",
        "question_en": "Where should people use this most comfortably?",
        "question_tr": "Insanlar bunu en rahat nerede kullanmali?",
        "example": "Website, phone app, desktop program, or 'I'm not sure'.",
        "default": "If unsure, I recommend starting with a website since it requires no installation.",
    },
    {
        "id": "accounts_and_privacy",
        "question_en": "Do users need to create accounts or store private information?",
        "question_tr": "Kullanicilarin hesap acmasi veya ozel bilgi saklamasi gerekiyor mu?",
        "example": "Example: email login, address, payment info; or none of these.",
        "default": "If not needed, I recommend starting without accounts or private data collection.",
    },
    {
        "id": "business_model",
        "question_en": "Will this project be free, earn money, or have you not decided yet?",
        "question_tr": "Bu proje ucretsiz mi olacak, para kazandiracak mi, yoksa simdilik karar vermedin mi?",
        "example": "Example: completely free, monthly subscription, B2B sales, or not sure.",
        "default": "If unsure, I recommend validating the first working version for free.",
    },
    {
        "id": "language",
        "question_en": "What language will the first version be used in?",
        "question_tr": "Ilk surum hangi dilde kullanilacak?",
        "example": "Turkish only, English only, or multiple languages.",
        "default": "If your first users are local, I recommend starting with one language.",
    },
    {
        "id": "visual_style",
        "question_en": "How should the project feel to users?",
        "question_tr": "Proje kullaniciya nasil hissettirmeli?",
        "example": "Clean and trustworthy, fun and colorful, serious and corporate, or not sure.",
        "default": "If unsure, I recommend a clean and trustworthy look.",
    },
    {
        "id": "first_success",
        "question_en": "In the first working version, what single task should a user complete successfully for you to say 'this project works'?",
        "question_tr": "Ilk calisan surumde kullanici hangi tek isi basarabilirse 'bu proje calisiyor' dersin?",
        "example": "Example: create a listing, book an appointment, or download a report.",
        "default": "I recommend a small first version that completes one main task flawlessly.",
    },
]


class Phase0Error(RuntimeError):
    pass


def checked_entry(path: Path, *, directory=False):
    """Inspect without following existing links; missing is distinct from invalid."""
    try:
        info = path.lstat()
    except FileNotFoundError:
        return None
    reparse = getattr(info, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0)
    valid = stat.S_ISDIR(info.st_mode) if directory else stat.S_ISREG(info.st_mode) and info.st_nlink == 1
    if reparse or not valid:
        raise Phase0Error(f"Unsafe Phase-0 path: {path}")
    return info


def state_entry(path: Path):
    if checked_entry(path.parent, directory=True) is None:
        return None
    return checked_entry(path)


def load_json(path: Path):
    if state_entry(path) is None:
        raise Phase0Error("Phase-0 has not started.")
    state = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(state, dict):
        raise Phase0Error("Invalid Phase-0 state.")
    index = state.get("current_question_index")
    answers = state.get("answers")
    status = state.get("status")
    if (type(index) is not int or not isinstance(answers, dict)
            or not isinstance(state.get("started_at"), str)
            or not ((status == "IN_PROGRESS" and 0 <= index < len(QUESTIONS))
                    or (status == "PHASE0_COMPLETE" and index == len(QUESTIONS)
                        and isinstance(state.get("completed_at"), str)))
            or any(not isinstance(answers.get(q["id"]), str) or not answers[q["id"]].strip()
                   for q in QUESTIONS[:index])):
        raise Phase0Error("Invalid Phase-0 state.")
    return state


def save_json(path: Path, payload, *, create=False):
    # Serialize before touching the filesystem; never truncate the live state.
    data = json.dumps(payload, indent=2, ensure_ascii=False).encode("utf-8")
    previous = state_entry(path)
    if create and previous is not None:
        raise Phase0Error("Phase-0 state already exists.")
    if not create and previous is None:
        raise Phase0Error("Phase-0 has not started.")
    if checked_entry(path.parent, directory=True) is None:
        path.parent.mkdir(exist_ok=True)
    checked_entry(path.parent, directory=True)
    with tempfile.TemporaryDirectory(prefix=".phase0-", dir=path.parent) as staging:
        staged = Path(staging) / "state.json"
        with staged.open("xb") as stream:
            if stream.write(data) != len(data):
                raise Phase0Error("Incomplete Phase-0 state write.")
            stream.flush()
            os.fsync(stream.fileno())
        if previous is not None:
            staged.chmod(stat.S_IMODE(previous.st_mode))
        current = state_entry(path)
        if create:
            if current is not None:
                raise Phase0Error("Phase-0 state already exists.")
            # Publish completed bytes without replacing any existing entry.
            os.link(staged, path)
        else:
            if current is None or not os.path.samestat(previous, current):
                raise Phase0Error("Phase-0 state changed before publication.")
            os.replace(staged, path)
    # Ordinary single-writer failure protection, not a concurrent transaction
    # or crash-durability/metadata/automatic rollback guarantee.


def question_payload(index: int):
    question = QUESTIONS[index]
    return {
        "phase0_status": "IN_PROGRESS",
        "question_number": index + 1,
        "total_questions": len(QUESTIONS),
        **question,
    }


def start():
    if state_entry(PHASE0_STATE_PATH) is not None:
        state = load_json(PHASE0_STATE_PATH)
        if state.get("status") == "PHASE0_COMPLETE":
            return {
                "phase0_status": "PHASE0_COMPLETE",
                "answers": state["answers"],
                "message": "Phase-0 is already complete.",
            }
        return question_payload(state["current_question_index"])

    state = {
        "status": "IN_PROGRESS",
        "started_at": datetime.now(timezone.utc).isoformat(),
        "current_question_index": 0,
        "answers": {},
    }
    save_json(PHASE0_STATE_PATH, state, create=True)
    return question_payload(0)


def answer(value: str):
    if not isinstance(value, str) or not value.strip():
        raise Phase0Error("The answer cannot be empty.")
    if state_entry(PHASE0_STATE_PATH) is None:
        raise Phase0Error("Phase-0 has not started.")

    state = load_json(PHASE0_STATE_PATH)
    if state.get("status") == "PHASE0_COMPLETE":
        raise Phase0Error("Phase-0 is already complete.")

    index = state["current_question_index"]
    question = QUESTIONS[index]
    state["answers"][question["id"]] = value.strip()
    next_index = index + 1

    if next_index >= len(QUESTIONS):
        state.update(
            {
                "status": "PHASE0_COMPLETE",
                "current_question_index": next_index,
                "completed_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        save_json(PHASE0_STATE_PATH, state)
        return {
            "phase0_status": "PHASE0_COMPLETE",
            "answers": state["answers"],
            "message": (
                "Phase-0 contract is complete. Summarize the decisions and create "
                "the implementation plan before writing product code."
            ),
        }

    state["current_question_index"] = next_index
    save_json(PHASE0_STATE_PATH, state)
    return question_payload(next_index)


def status():
    if state_entry(PHASE0_STATE_PATH) is None:
        return {"phase0_status": "NOT_STARTED"}
    return load_json(PHASE0_STATE_PATH)


def parse_args():
    parser = argparse.ArgumentParser(description="Universal Agent OS Phase-0 interview")
    subparsers = parser.add_subparsers(dest="command", required=True)
    subparsers.add_parser("start")
    answer_parser = subparsers.add_parser("answer")
    answer_parser.add_argument("--value", required=True)
    subparsers.add_parser("status")
    return parser.parse_args()


def main():
    args = parse_args()
    try:
        if args.command == "start":
            result = start()
        elif args.command == "answer":
            result = answer(args.value)
        else:
            result = status()
        print(json.dumps(result, indent=2, ensure_ascii=False))
    except (Phase0Error, OSError, ValueError) as exc:
        print(
            json.dumps(
                {"success": False, "error": str(exc)},
                indent=2,
                ensure_ascii=False,
            )
        )
        raise SystemExit(1)


if __name__ == "__main__":
    main()
