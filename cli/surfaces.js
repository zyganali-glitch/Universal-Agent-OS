const fs = require('fs');
const path = require('path');

// The workspace root is selected by the caller. Never follow links below it
// when inspecting fixed governance paths. This is not a concurrent-mutation guard.
function inspectSurface(root, relative, kind = 'file') {
  const parts = relative.split('/');
  let current = root;
  for (let i = 0; i < parts.length; i++) {
    current = path.join(current, parts[i]);
    let stat;
    try {
      stat = fs.lstatSync(current);
    } catch (error) {
      return error.code === 'ENOENT' ? 'MISSING' : `UNAVAILABLE (${error.code || 'I/O error'})`;
    }
    const expected = i === parts.length - 1 ? kind : 'directory';
    if (stat.isSymbolicLink() || !(expected === 'directory' ? stat.isDirectory() : stat.isFile())) {
      return `INVALID (expected ${expected}: ${parts.slice(0, i + 1).join('/')})`;
    }
  }
  return null;
}

function inspectContinue(root) {
  const names = ['.agent/workflows/continue.md', '.agent/workflows/devam.md'];
  const results = names.map(name => inspectSurface(root, name));
  return results.includes(null) ? null : names.map((name, i) => `${name}: ${results[i]}`).join('; ');
}

module.exports = { inspectSurface, inspectContinue };
