// Tiny IndexedDB wrapper for audio recordings (Voice Bank and shadowing takes).
const DB = 'relingo';
const STORE = 'recordings';

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

export interface Recording {
  blob: Blob;
  text: string;
  by: string; // who recorded it, e.g. "Mum"
  at: number;
}

export const putRecording = (key: string, rec: Recording) => tx('readwrite', (s) => s.put(rec, key));
export const getRecording = (key: string) => tx<Recording | undefined>('readonly', (s) => s.get(key));
export const deleteRecording = (key: string) => tx('readwrite', (s) => s.delete(key));
export const allRecordingKeys = () => tx<IDBValidKey[]>('readonly', (s) => s.getAllKeys()).then((k) => k.map(String));

/** Keys of everything in the Voice Bank, kept in memory for quick lookups. */
export const bankKeys = new Set<string>();
export async function refreshBankKeys() {
  try {
    const keys = await allRecordingKeys();
    bankKeys.clear();
    keys.filter((k) => k.startsWith('bank:')).forEach((k) => bankKeys.add(k.slice(5)));
  } catch {
    /* private mode */
  }
}
