/**
 * Problem Image & AI State Store
 * Holds uploaded problem images in memory with IndexedDB persistence
 * to survive Next.js client-side navigations across the booking funnel.
 */

let memoryImage: File | null = null;
let memoryImageUrl: string | null = null;

const DB_NAME = "ServiceHubAIDB";
const STORE_NAME = "ai_images";

function openDB(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !window.indexedDB) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function setPendingProblemImage(file: File | null) {
  memoryImage = file;
  if (file) {
    try {
      if (memoryImageUrl) URL.revokeObjectURL(memoryImageUrl);
      memoryImageUrl = URL.createObjectURL(file);
    } catch {
      memoryImageUrl = null;
    }
    // Also save to indexedDB
    openDB().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(file, "pending_file");
      } catch {
        // ignore
      }
    });
  } else {
    memoryImageUrl = null;
    openDB().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete("pending_file");
      } catch {
        // ignore
      }
    });
  }
}

export function getPendingProblemImage(): File | null {
  return memoryImage;
}

export function getPendingProblemImageUrl(): string | null {
  return memoryImageUrl;
}

export async function restorePendingProblemImage(): Promise<File | null> {
  if (memoryImage) return memoryImage;
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get("pending_file");
      req.onsuccess = () => {
        if (req.result instanceof File) {
          memoryImage = req.result;
          try {
            memoryImageUrl = URL.createObjectURL(req.result);
          } catch {
            // ignore
          }
          resolve(req.result);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
