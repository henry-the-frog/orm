import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { defineModel, resetAll } from '../src/index.js';

const User = defineModel('User', {
  name: { type: 'string' },
  email: { type: 'string' },
  age: { type: 'number', default: 0 },
});

const Post = defineModel('Post', {
  title: { type: 'string' },
  body: { type: 'string' },
  userId: { type: 'number' },
});

beforeEach(() => resetAll());

describe('CRUD', () => {
  it('should create records', () => {
    const user = User.create({ name: 'Alice', email: 'alice@test.com', age: 30 });
    assert.equal(user.name, 'Alice');
    assert.ok(user.id);
  });
  it('should find by id', () => {
    const user = User.create({ name: 'Bob' });
    const found = User.find(user.id);
    assert.equal(found.name, 'Bob');
  });
  it('should return null for missing', () => {
    assert.equal(User.find(999), null);
  });
  it('should update', () => {
    const user = User.create({ name: 'Alice', age: 25 });
    user.update({ age: 26 });
    assert.equal(User.find(user.id).age, 26);
  });
  it('should destroy', () => {
    const user = User.create({ name: 'Alice' });
    user.destroy();
    assert.equal(User.find(user.id), null);
  });
});

describe('Queries', () => {
  it('should findAll', () => {
    User.create({ name: 'Alice' });
    User.create({ name: 'Bob' });
    assert.equal(User.findAll().length, 2);
  });
  it('should where with conditions', () => {
    User.create({ name: 'Alice', age: 30 });
    User.create({ name: 'Bob', age: 25 });
    User.create({ name: 'Charlie', age: 30 });
    const results = User.where({ age: 30 });
    assert.equal(results.length, 2);
  });
  it('should where with function', () => {
    User.create({ name: 'Alice', age: 30 });
    User.create({ name: 'Bob', age: 25 });
    const results = User.where({ age: (a) => a > 27 });
    assert.equal(results.length, 1);
  });
  it('should findBy', () => {
    User.create({ name: 'Alice' });
    assert.equal(User.findBy({ name: 'Alice' }).name, 'Alice');
    assert.equal(User.findBy({ name: 'Nobody' }), null);
  });
  it('should count', () => {
    User.create({ name: 'A' });
    User.create({ name: 'B' });
    assert.equal(User.count(), 2);
  });
  it('should first and last', () => {
    User.create({ name: 'First' });
    User.create({ name: 'Last' });
    assert.equal(User.first().name, 'First');
    assert.equal(User.last().name, 'Last');
  });
});

describe('Defaults', () => {
  it('should use default values', () => {
    const user = User.create({ name: 'Test' });
    assert.equal(user.age, 0);
  });
});

describe('Relations', () => {
  it('should hasMany', () => {
    const user = User.create({ name: 'Alice' });
    Post.create({ title: 'Post 1', userId: user.id });
    Post.create({ title: 'Post 2', userId: user.id });
    Post.create({ title: 'Other', userId: 999 });
    const posts = user.hasMany(Post, 'userId');
    assert.equal(posts.length, 2);
  });
  it('should belongsTo', () => {
    const user = User.create({ name: 'Alice' });
    const post = Post.create({ title: 'Post', userId: user.id });
    const owner = post.belongsTo(User, 'userId');
    assert.equal(owner.name, 'Alice');
  });
});

describe('toJSON', () => {
  it('should serialize', () => {
    const user = User.create({ name: 'Alice', age: 30 });
    const json = user.toJSON();
    assert.equal(json.name, 'Alice');
    assert.ok(json.id);
  });
});

describe('destroyAll', () => {
  it('should clear all records', () => {
    User.create({ name: 'A' });
    User.create({ name: 'B' });
    User.destroyAll();
    assert.equal(User.count(), 0);
  });
});
