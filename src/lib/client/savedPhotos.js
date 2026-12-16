const DATABASE_NAME = 'snapcart-local-library';
const DATABASE_VERSION = 1;
const STORE_NAME = 'saved-photos';

function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Saved photos are not supported in this browser.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };

    request.onerror = () => {
      reject(request.error || new Error('Could not open saved photos.'));
    };

    request.onblocked = () => {
      reject(new Error('Saved photo storage is busy. Close other SnapCart tabs and try again.'));
    };
  });
}

function runStoreRequest(mode, createRequest) {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    let result;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      database.close();
      reject(error || new Error('Could not update saved photos.'));
    };

    try {
      const request = createRequest(transaction.objectStore(STORE_NAME));
      request.onsuccess = () => {
        result = request.result;
      };
      request.onerror = () => fail(request.error);
    } catch (error) {
      fail(error);
      return;
    }

    transaction.oncomplete = () => {
      if (settled) return;
      settled = true;
      database.close();
      resolve(result);
    };
    transaction.onerror = () => fail(transaction.error);
    transaction.onabort = () => fail(transaction.error);
  }));
}

export async function listSavedPhotos() {
  const records = await runStoreRequest('readonly', (store) => store.getAll());
  return records.sort((first, second) => second.savedAt - first.savedAt);
}

export async function savePhoto(file) {
  const record = {
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: file.name,
    type: file.type || 'image/jpeg',
    blob: file,
    savedAt: Date.now(),
  };
  await runStoreRequest('readwrite', (store) => store.put(record));
  return record;
}

export function removeSavedPhoto(id) {
  return runStoreRequest('readwrite', (store) => store.delete(id));
}
