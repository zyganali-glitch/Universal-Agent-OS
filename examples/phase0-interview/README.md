# Phase-0 Interview Reference Implementation

This directory contains a platform-agnostic reference implementation of the Universal Agent OS Phase-0 consultation interview.

## What It Does

The Phase-0 interview captures 8 governance decisions before any code is written:

1. **Project Idea** — What problem does this solve?
2. **Target Users** — Who will use it?
3. **Usage Platform** — Web, mobile, desktop?
4. **Accounts & Privacy** — Is authentication needed?
5. **Business Model** — Free, paid, undecided?
6. **Language** — Monolingual or multilingual?
7. **Visual Style** — Clean, fun, corporate?
8. **First Success** — What is the MVP completion criterion?

## Usage

```bash
# Start the interview
python phase0_interview.py start

# Answer the current question
python phase0_interview.py answer --value "A marketplace for local artisans"

# Check progress
python phase0_interview.py status
```

## Integration

This script is a reference implementation. To integrate with a specific platform:

- **Gate mechanism**: Add a pre-interview approval gate (e.g., Action Center, Slack approval, GitHub issue).
- **Storage**: Replace the JSON file persistence with your preferred storage backend.
- **Questions**: Extend or customize the question set for your domain.

The core contract: **no code until Phase-0 is complete**.

## Files

- `phase0_interview.py` — The interview engine
- `run_artifacts/` — Created at runtime to store interview state (gitignored)

## State safety / Durum güvenliği

The direct Python reference CLI also rejects linked or wrong-type state paths, multiply linked files and invalid state data. It stages complete UTF-8 JSON bytes in a private sibling directory, flushes and syncs them before publication; initial creation requires a non-replacing hard link and updates use same-filesystem replacement. Ordinary pre-publication failures preserve the existing state; filesystems without hard-link support cannot create a new contract. No automatic rollback, concurrent mutation or crash-durability/metadata guarantee.

Doğrudan Python referans CLI da bağlantılı veya yanlış türde durum yollarını, birden fazla hardlink içeren dosyaları ve geçersiz durum verisini reddeder. Tam UTF-8 JSON baytlarını aynı üst dizindeki özel bir geçici dizinde hazırlayıp yayımlamadan önce flush ve sync uygular; ilk kayıt mevcut girdiyi değiştirmeyen hardlink gerektirir, güncellemeler aynı dosya sisteminde replace kullanır. Olağan yayımlama öncesi hatalarda mevcut durum korunur; hardlink desteği olmayan dosya sistemlerinde yeni sözleşme oluşturulamaz. Otomatik geri alma, eşzamanlı değişiklik veya çökme dayanıklılığı/metadata garantisi verilmez.
