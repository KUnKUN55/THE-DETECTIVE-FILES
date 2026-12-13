import { SaveFileExport } from '../types/game';

const DB_NAME = 'TheDetectiveFilesDB';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const PRIMARY_KEY = 'autosave-v1';
const FALLBACK_LS_KEY = 'the-detective-files-autosave-v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function persistSavePayload(payload: SaveFileExport): Promise<void> {
  try {
    localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors on localStorage fallback
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(payload, PRIMARY_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // LocalStorage backup already written
  }
}

export async function loadSavePayload(): Promise<SaveFileExport | null> {
  try {
    const db = await openDatabase();
    const record = await new Promise<SaveFileExport | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(PRIMARY_KEY);
      req.onsuccess = () => resolve((req.result as SaveFileExport | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record && validateSaveFile(record).valid) {
      return record;
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = localStorage.getItem(FALLBACK_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (validateSaveFile(parsed).valid) {
      return parsed as SaveFileExport;
    }
  } catch {
    return null;
  }
  return null;
}

export async function clearPersistedSave(): Promise<void> {
  try {
    localStorage.removeItem(FALLBACK_LS_KEY);
  } catch {
    // ignore
  }
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(PRIMARY_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export function validateSaveFile(input: unknown): { valid: boolean; error?: string } {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'โครงสร้างไฟล์บันทึกไม่ถูกต้อง (ไม่ใช่ JSON Object)' };
  }
  const data = input as Partial<SaveFileExport>;
  if (data.app !== 'THE_DETECTIVE_FILES') {
    return { valid: false, error: 'ไฟล์นี้ไม่ใช่ไฟล์บันทึกของเกม THE DETECTIVE FILES' };
  }
  if (data.schemaVersion !== 1) {
    return { valid: false, error: `เวอร์ชันไฟล์บันทึกไม่รองรับ (v${String(data.schemaVersion)})` };
  }
  if (!data.cases || typeof data.cases !== 'object') {
    return { valid: false, error: 'ไม่พบข้อมูลความคืบหน้าคดีในไฟล์บันทึก' };
  }
  if (!data.settings || typeof data.settings !== 'object') {
    return { valid: false, error: 'ไม่พบข้อมูลการตั้งค่าในไฟล์บันทึก' };
  }
  return { valid: true };
}
