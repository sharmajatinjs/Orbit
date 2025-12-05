// js/db.js
const DB_NAME = 'OrbitDB';
const DB_VERSION = 1;

export const db = {
    instance: null,

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                // Store 1: User Profile (key: 'profile')
                if (!db.objectStoreNames.contains('user')) {
                    db.createObjectStore('user', { keyPath: 'id' });
                }
                // Store 2: Sessions (key: timestamp)
                if (!db.objectStoreNames.contains('sessions')) {
                    const sessionStore = db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
                    sessionStore.createIndex('date', 'date', { unique: false });
                }
            };

            request.onsuccess = (e) => {
                this.instance = e.target.result;
                resolve(this.instance);
            };

            request.onerror = (e) => reject(e);
        });
    },

    async saveUser(name, imageBlob) {
        return this.transaction('user', 'readwrite', (store) => {
            store.put({ id: 'profile', name, image: imageBlob, joined: new Date() });
        });
    },

    async getUser() {
        return this.transaction('user', 'readonly', (store) => store.get('profile'));
    },

    async saveSession(sessionData) {
        return this.transaction('sessions', 'readwrite', (store) => {
            store.add(sessionData);
        });
    },

    async getAllSessions() {
        return this.transaction('sessions', 'readonly', (store) => store.getAll());
    },

    async clearAll() {
        // Privacy requirement: Full delete
        const tx = this.instance.transaction(['user', 'sessions'], 'readwrite');
        tx.objectStore('user').clear();
        tx.objectStore('sessions').clear();
        return new Promise(resolve => tx.oncomplete = resolve);
    },

    // Helper wrapper for transactions
    transaction(storeName, mode, callback) {
        return new Promise((resolve, reject) => {
            const tx = this.instance.transaction(storeName, mode);
            const store = tx.objectStore(storeName);
            const request = callback(store);
            
            tx.oncomplete = () => resolve(request?.result); // For simple get requests
            if (request instanceof IDBRequest) {
                request.onsuccess = () => resolve(request.result);
            }
            tx.onerror = () => reject(tx.error);
        });
    }
};