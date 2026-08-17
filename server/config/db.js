const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const genId = () => crypto.randomBytes(12).toString('hex');
const now = () => new Date().toISOString();

const readCol = (name) => {
  const fp = path.join(DATA_DIR, `${name}.json`);
  if (!fs.existsSync(fp)) return [];
  try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch { return []; }
};

const writeCol = (name, data) => {
  fs.writeFileSync(path.join(DATA_DIR, `${name}.json`), JSON.stringify(data, null, 2));
};

const matches = (doc, q) => {
  if (!q || !Object.keys(q).length) return true;
  for (const [k, v] of Object.entries(q)) {
    if (k === '$or') { if (!v.some(c => matches(doc, c))) return false; }
    else if (v && typeof v === 'object') {
      if ('$regex' in v) { if (!new RegExp(v.$regex, v.$options || '').test(String(doc[k] ?? ''))) return false; }
      else if ('$gt' in v && !(doc[k] > v.$gt)) return false;
      else if ('$gte' in v && !(doc[k] >= v.$gte)) return false;
      else if ('$lt' in v && !(doc[k] < v.$lt)) return false;
      else if ('$lte' in v && !(doc[k] <= v.$lte)) return false;
      else if ('$in' in v && !v.$in.includes(doc[k])) return false;
    } else if (v !== undefined && doc[k] !== v) return false;
  }
  return true;
};

class Doc {
  constructor(data, col) { Object.assign(this, data); this._col = col; }
  async save() {
    const c = readCol(this._col);
    const plain = { ...this }; delete plain._col;
    plain.updatedAt = now();
    const i = c.findIndex(d => d._id === plain._id);
    if (i === -1) c.push(plain); else c[i] = plain;
    writeCol(this._col, c);
    Object.assign(this, plain);
    return this;
  }
}

class Model {
  constructor(name) { this.name = name; }
  async find(q = {}) {
    const clean = {};
    for (const [k, v] of Object.entries(q)) { if (v !== undefined) clean[k] = v; }
    return readCol(this.name).filter(d => matches(d, clean)).map(d => new Doc(d, this.name));
  }
  async findOne(q = {}) { return (await this.find(q))[0] ?? null; }
  async findById(id) {
    const d = readCol(this.name).find(x => x._id === id);
    return d ? new Doc(d, this.name) : null;
  }
  async create(data) {
    const c = readCol(this.name);
    const doc = { _id: genId(), ...data, createdAt: now(), updatedAt: now() };
    c.push(doc); writeCol(this.name, c);
    return new Doc(doc, this.name);
  }
  async findByIdAndDelete(id) {
    const c = readCol(this.name);
    const i = c.findIndex(d => d._id === id);
    if (i === -1) return null;
    const [del] = c.splice(i, 1); writeCol(this.name, c); return del;
  }
  async findByIdAndUpdate(id, upd) {
    const c = readCol(this.name);
    const i = c.findIndex(d => d._id === id);
    if (i === -1) return null;
    c[i] = { ...c[i], ...upd, updatedAt: now() }; writeCol(this.name, c);
    return new Doc(c[i], this.name);
  }
  async distinct(field) {
    return [...new Set(readCol(this.name).map(d => d[field]).filter(Boolean))];
  }
  async countDocuments(q = {}) { return (await this.find(q)).length; }
}

const _m = {};
module.exports = { model: (name) => { if (!_m[name]) _m[name] = new Model(name); return _m[name]; } };
