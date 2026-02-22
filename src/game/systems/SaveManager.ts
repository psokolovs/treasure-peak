const DB_NAME = 'treasure-peak-saves';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const BACKUP_STORE = 'backups';
const SCHEMA_VERSION = 1;
const MAX_BACKUPS_PER_SLOT = 3;

export interface SaveData {
  version: number;
  slotId: number;
  timestamp: number;
  checksum: string;
  data: {
    resources: any;
    progression: any;
    session: any;
    profile: any;
  };
}

export class SaveManager {
  private db: IDBDatabase | null = null;
  private useLocalStorage = false;

  async init(): Promise<boolean> {
    try {
      this.db = await this.openDB();
      return true;
    } catch (err) {
      console.warn('SaveManager: IndexedDB unavailable, falling back to localStorage', err);
      this.useLocalStorage = true;
      return false;
    }
  }

  private openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'slotId' });
        }
        if (!db.objectStoreNames.contains(BACKUP_STORE)) {
          db.createObjectStore(BACKUP_STORE, { keyPath: ['slotId', 'backupIndex'] });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private computeChecksum(data: any): string {
    const str = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash + char) | 0;
    }
    return hash.toString(36);
  }

  async save(slotId: number, gameData: SaveData['data']): Promise<boolean> {
    const saveData: SaveData = {
      version: SCHEMA_VERSION,
      slotId,
      timestamp: Date.now(),
      checksum: this.computeChecksum(gameData),
      data: gameData,
    };

    try {
      if (this.useLocalStorage) {
        return this.saveToLocalStorage(saveData);
      }
      await this.saveToIDB(saveData);
      await this.rotateBackup(saveData);
      return true;
    } catch (err) {
      console.error('SaveManager: save failed', err);
      // Retry once
      try {
        if (this.useLocalStorage) {
          return this.saveToLocalStorage(saveData);
        }
        await this.saveToIDB(saveData);
        return true;
      } catch {
        return false;
      }
    }
  }

  async load(slotId: number): Promise<SaveData['data'] | null> {
    try {
      const saveData = this.useLocalStorage
        ? this.loadFromLocalStorage(slotId)
        : await this.loadFromIDB(slotId);

      if (!saveData) return null;

      // Verify checksum
      const expectedChecksum = this.computeChecksum(saveData.data);
      if (saveData.checksum !== expectedChecksum) {
        console.warn('SaveManager: checksum mismatch, attempting backup recovery');
        return this.loadFromBackup(slotId);
      }

      // Migrate if needed
      if (saveData.version < SCHEMA_VERSION) {
        return this.migrate(saveData);
      }

      return saveData.data;
    } catch (err) {
      console.error('SaveManager: load failed', err);
      return this.loadFromBackup(slotId);
    }
  }

  async delete(slotId: number): Promise<boolean> {
    try {
      if (this.useLocalStorage) {
        localStorage.removeItem(`tp-save-${slotId}`);
        for (let i = 0; i < MAX_BACKUPS_PER_SLOT; i++) {
          localStorage.removeItem(`tp-backup-${slotId}-${i}`);
        }
        return true;
      }

      const tx = this.db!.transaction([STORE_NAME, BACKUP_STORE], 'readwrite');
      tx.objectStore(STORE_NAME).delete(slotId);
      for (let i = 0; i < MAX_BACKUPS_PER_SLOT; i++) {
        tx.objectStore(BACKUP_STORE).delete([slotId, i]);
      }
      await this.txComplete(tx);
      return true;
    } catch {
      return false;
    }
  }

  async listSlots(): Promise<Array<{ slotId: number; timestamp: number; playerName?: string; rank?: number; treasures?: number } | null>> {
    const slots: Array<any | null> = [null, null, null];

    for (let i = 0; i < 3; i++) {
      try {
        const saveData = this.useLocalStorage
          ? this.loadFromLocalStorage(i)
          : await this.loadFromIDB(i);

        if (saveData) {
          slots[i] = {
            slotId: i,
            timestamp: saveData.timestamp,
            playerName: saveData.data.profile?.playerName,
            rank: saveData.data.progression?.currentRank,
            treasures: saveData.data.progression?.totalTreasuresDeposited,
          };
        }
      } catch {
        // Slot empty or corrupted
      }
    }

    return slots;
  }

  isUsingLocalStorage(): boolean {
    return this.useLocalStorage;
  }

  // --- IndexedDB operations ---
  private saveToIDB(saveData: SaveData): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(saveData);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  private loadFromIDB(slotId: number): Promise<SaveData | null> {
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).get(slotId);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error);
    });
  }

  // --- localStorage fallback ---
  private saveToLocalStorage(saveData: SaveData): boolean {
    try {
      localStorage.setItem(`tp-save-${saveData.slotId}`, JSON.stringify(saveData));
      return true;
    } catch {
      return false;
    }
  }

  private loadFromLocalStorage(slotId: number): SaveData | null {
    const raw = localStorage.getItem(`tp-save-${slotId}`);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  // --- Backup rotation ---
  private async rotateBackup(saveData: SaveData): Promise<void> {
    const backupIndex = Math.floor(Date.now() / 1000) % MAX_BACKUPS_PER_SLOT;
    const backup = { ...saveData, backupIndex, slotId: saveData.slotId };

    if (this.useLocalStorage) {
      localStorage.setItem(`tp-backup-${saveData.slotId}-${backupIndex}`, JSON.stringify(backup));
      return;
    }

    const tx = this.db!.transaction(BACKUP_STORE, 'readwrite');
    tx.objectStore(BACKUP_STORE).put(backup);
    await this.txComplete(tx);
  }

  private async loadFromBackup(slotId: number): Promise<SaveData['data'] | null> {
    for (let i = 0; i < MAX_BACKUPS_PER_SLOT; i++) {
      try {
        let backup: SaveData | null = null;

        if (this.useLocalStorage) {
          const raw = localStorage.getItem(`tp-backup-${slotId}-${i}`);
          if (raw) backup = JSON.parse(raw);
        } else {
          backup = await new Promise((resolve, reject) => {
            const tx = this.db!.transaction(BACKUP_STORE, 'readonly');
            const request = tx.objectStore(BACKUP_STORE).get([slotId, i]);
            request.onsuccess = () => resolve(request.result ?? null);
            request.onerror = () => reject(request.error);
          });
        }

        if (backup) {
          const checksum = this.computeChecksum(backup.data);
          if (backup.checksum === checksum) {
            return backup.data;
          }
        }
      } catch {
        continue;
      }
    }
    return null;
  }

  // --- Migration framework ---

  /**
   * Registry of migration functions. Each key is the source version,
   * and the function transforms data from that version to version + 1.
   * Add entries here when bumping SCHEMA_VERSION.
   *
   * Example:
   *   1: (data) => { data.profile.settings = { musicVolume: 1 }; return data; },
   */
  private static MIGRATIONS: Record<number, (data: any) => any> = {};

  private migrate(saveData: SaveData): SaveData['data'] {
    let data = saveData.data;
    let version = saveData.version;

    while (version < SCHEMA_VERSION) {
      const migrator = SaveManager.MIGRATIONS[version];
      if (!migrator) {
        console.error(`SaveManager: missing migration from v${version} to v${version + 1}`);
        break;
      }
      data = migrator(data);
      version++;
    }

    return data;
  }

  // --- Emergency save (sync, for beforeunload) ---

  saveEmergency(slotId: number, gameData: SaveData['data']): void {
    try {
      localStorage.setItem(
        `tp-emergency-save-${slotId}`,
        JSON.stringify({
          version: SCHEMA_VERSION,
          slotId,
          timestamp: Date.now(),
          data: gameData,
        })
      );
    } catch {
      // localStorage full or unavailable — nothing we can do
    }
  }

  /**
   * Check for an emergency save that's newer than the normal save.
   * Returns the emergency data if found and newer, otherwise null.
   */
  async recoverEmergencySave(slotId: number): Promise<SaveData['data'] | null> {
    const key = `tp-emergency-save-${slotId}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    try {
      const emergency = JSON.parse(raw);
      const normalData = this.useLocalStorage
        ? this.loadFromLocalStorage(slotId)
        : await this.loadFromIDB(slotId);

      if (!normalData || emergency.timestamp > normalData.timestamp) {
        localStorage.removeItem(key);
        // Promote emergency save to a proper save
        await this.save(slotId, emergency.data);
        return emergency.data;
      }

      // Normal save is newer; discard emergency
      localStorage.removeItem(key);
    } catch {
      localStorage.removeItem(key);
    }
    return null;
  }

  private txComplete(tx: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}
