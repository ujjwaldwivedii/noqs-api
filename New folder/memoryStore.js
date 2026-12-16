
class MemoryStore {
  constructor(now = Date.now) {
    this.map = new Map();
    this.now = now;
  }

  async get(key) {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= this.now()) {
      this.map.delete(key); 
      return null;
    }
    return entry.value;
  }

  async set(key, value, ttlSeconds) {
    this.map.set(key, { value, expiresAt: this.now() + ttlSeconds * 1000 });
  }

  async del(key) {
    return this.map.delete(key) ? 1 : 0;
  }

  async flush() {
    this.map.clear();
  }

  size() {
    return this.map.size;
  }
}

module.exports = MemoryStore;