export class StorageService {
  private static instance: StorageService;
  static getInstance() { if (!this.instance) this.instance = new StorageService(); return this.instance; }

  private ns(key: string) { return `pm:${key}`; }

  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(this.ns(key));
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch { return fallback; }
  }

  set<T>(key: string, value: T) {
    try { localStorage.setItem(this.ns(key), JSON.stringify(value)); } catch {}
  }
}

export const storageService = StorageService.getInstance();
