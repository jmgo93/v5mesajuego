const abrir = (): Promise<IDBDatabase> => new Promise((ok, no) => { const r = indexedDB.open('mesa-granada', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('audio', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let db: Promise<IDBDatabase> | null = null;
const tx = async <T>(st: string, modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> => { db ??= abrir(); const d = await db; return new Promise((ok, no) => { const r = f(d.transaction(st, modo).objectStore(st)); r.onsuccess = () => ok(r.result as T); r.onerror = () => no(r.error); }); };
export const leer = <T>(k: string): Promise<T | undefined> => tx<T | undefined>('kv', 'readonly', s => s.get(k));
export const guardar = (k: string, v: unknown): Promise<unknown> => tx('kv', 'readwrite', s => s.put(v, k));
export const borrar = (k: string): Promise<unknown> => tx('kv', 'readwrite', s => s.delete(k));
export interface Pista { id: string; n: string; b: Blob }
export const pistas = (): Promise<Pista[]> => tx('audio', 'readonly', s => s.getAll());
export const ponerPista = (p: Pista): Promise<unknown> => tx('audio', 'readwrite', s => s.put(p));
export const quitarPista = (id: string): Promise<unknown> => tx('audio', 'readwrite', s => s.delete(id));
// --- cifrado: sal(16) | iv(12) | AES-GCM(gzip(json))
const VUELTAS = 310000;
export const derivar = async (clave: string, sal: Uint8Array): Promise<CryptoKey> => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal as BufferSource, iterations: VUELTAS }, await crypto.subtle.importKey('raw', new TextEncoder().encode(clave.trim().toLowerCase().replace(/\s+/g, '-')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
export const pasar = async (b: BufferSource, t: CompressionStream | DecompressionStream): Promise<ArrayBuffer> => new Response(new Blob([b]).stream().pipeThrough(t as unknown as ReadableWritablePair<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>)).arrayBuffer();
export const abrirSobre = async <T>(dat: ArrayBuffer, llave: (sal: Uint8Array) => Promise<CryptoKey>): Promise<T> => { const u = new Uint8Array(dat); const k = await llave(u.slice(0, 16)); const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(16, 28) }, k, u.slice(28)); return JSON.parse(new TextDecoder().decode(await pasar(p, new DecompressionStream('gzip')))) as T; };
export const cerrarSobre = async (v: unknown, clave: string): Promise<Blob> => { const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)); const z = await pasar(new TextEncoder().encode(JSON.stringify(v)), new CompressionStream('gzip')); return new Blob([sal, iv, await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await derivar(clave, sal), z)]); };
