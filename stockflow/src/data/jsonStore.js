const fs = require('fs');
const path = require('path');

function filePath(name) {
  return path.join(__dirname, `${name}.json`);
}

function read(name) {
  try {
    const raw = fs.readFileSync(filePath(name), 'utf-8');
    return raw.trim() ? JSON.parse(raw) : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function write(name, data) {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2), 'utf-8');
}

function nextId(items) {
  return items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1;
}

module.exports = { read, write, nextId };
