import type { DeCliente, Partida, Version } from './tipos';
import { guardar, leer, pasar } from './guardado';
export const mayor = (a: Version, b: Version): boolean => a.g > b.g || (a.g === b.g && a.n > b.n);
// --- copia cifrada con la llave que viaja dentro del sobre del director: iv(12) | AES-GCM(gzip(json))
export const llaveCopia = (b64: string): Promise<CryptoKey> => crypto.subtle.importKey('raw', Uint8Array.from(atob(b64), c => c.charCodeAt(0)), 'AES-GCM', false, ['encrypt', 'decrypt']);
export const cerrarCopia = async (P: Partida, k: CryptoKey): Promise<ArrayBuffer> => { const iv = crypto.getRandomValues(new Uint8Array(12)); const z = await pasar(new TextEncoder().encode(JSON.stringify(P)), new CompressionStream('gzip')); return new Blob([iv, await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, z)]).arrayBuffer(); };
/** Devuelve null si no es una copia auténtica. La versión fiable es la de dentro. */
export const abrirCopia = async (b: unknown, k: CryptoKey): Promise<Partida | null> => { try { const u = bytes(b); const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12)); const P = JSON.parse(new TextDecoder().decode(await pasar(p, new DecompressionStream('gzip')))) as Partida; return P.v === 1 && Array.isArray(P.pjs) && Number.isInteger(P.g) ? P : null; } catch { return null; } };
const bytes = (b: unknown): Uint8Array<ArrayBuffer> => b instanceof ArrayBuffer ? new Uint8Array(b) : ArrayBuffer.isView(b) ? new Uint8Array(b.buffer as ArrayBuffer, b.byteOffset, b.byteLength).slice() : new Uint8Array();
// --- copia que guarda cada móvil o pantalla sin poder leerla
interface Ajena { v: Version; b: ArrayBuffer }
let ajena: Ajena | null = null, sala = '';
export const cargarAjena = async (codigo: string): Promise<void> => { sala = codigo; try { ajena = await leer<Ajena>('copia-' + codigo) ?? null; } catch { ajena = null; } };
export const versionAjena = (): Version | null => ajena?.v ?? null;
export const copiaAjena = (): Ajena | null => ajena;
export const guardarAjena = (v: Version, b: unknown): boolean => { if (ajena && !mayor(v, ajena.v)) return false; ajena = { v, b: bytes(b).buffer }; void guardar('copia-' + sala, ajena).catch(() => undefined); return true; };
export const entregaAjena = (): DeCliente | null => ajena ? { t: 'copia', b: ajena.b } : null;
// --- puntos de restauración del propio director
export interface Punto { ts: number; et: string; P: Partida }
const MAX = 30;
export const puntos = async (): Promise<Punto[]> => (await leer<Punto[]>('puntos')) ?? [];
export const ponerPunto = async (P: Partida, et: string): Promise<void> => { const x: Punto = { ts: Date.now(), et, P: { ...JSON.parse(JSON.stringify({ ...P, propios: [] })) as Partida } }; await guardar('puntos', [x, ...await puntos()].slice(0, MAX)); };
export const cuando = (ts: number): string => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(ts);
