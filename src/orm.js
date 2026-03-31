// orm.js — Tiny in-memory ORM

let _nextId = 1;

export class Model {
  static _store = new Map();
  static _schema = {};
  static _relations = {};

  constructor(attrs = {}) {
    this.id = attrs.id || _nextId++;
    const schema = this.constructor._schema;
    for (const [key, def] of Object.entries(schema)) {
      this[key] = attrs[key] !== undefined ? attrs[key] : def.default ?? null;
    }
  }

  save() {
    const store = this.constructor._getStore();
    store.set(this.id, this);
    return this;
  }

  update(attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (key !== 'id') this[key] = value;
    }
    return this.save();
  }

  destroy() {
    return this.constructor._getStore().delete(this.id);
  }

  toJSON() {
    const obj = { id: this.id };
    for (const key of Object.keys(this.constructor._schema)) obj[key] = this[key];
    return obj;
  }

  // Relations
  hasMany(ModelClass, foreignKey) {
    return ModelClass.where({ [foreignKey]: this.id });
  }

  belongsTo(ModelClass, foreignKey) {
    return ModelClass.find(this[foreignKey]);
  }

  // Static methods
  static _getStore() {
    if (!this._store.has(this.name)) this._store.set(this.name, new Map());
    return this._store.get(this.name);
  }

  static create(attrs) {
    return new this(attrs).save();
  }

  static find(id) {
    return this._getStore().get(id) || null;
  }

  static findAll() {
    return [...this._getStore().values()];
  }

  static where(conditions) {
    return this.findAll().filter(record => {
      for (const [key, value] of Object.entries(conditions)) {
        if (typeof value === 'function') {
          if (!value(record[key])) return false;
        } else if (record[key] !== value) return false;
      }
      return true;
    });
  }

  static findBy(conditions) {
    return this.where(conditions)[0] || null;
  }

  static count() { return this._getStore().size; }

  static destroyAll() { this._getStore().clear(); }

  static first() { const all = this.findAll(); return all[0] || null; }
  static last() { const all = this.findAll(); return all[all.length - 1] || null; }
}

// Helper to define a model
export function defineModel(name, schema) {
  const ModelClass = class extends Model {
    static _schema = schema;
  };
  Object.defineProperty(ModelClass, 'name', { value: name });
  return ModelClass;
}

export function resetAll() {
  Model._store.clear();
  _nextId = 1;
}
