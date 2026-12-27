import Peer, { type DataConnection, type PeerOptions } from 'peerjs';
import type { DeCliente, DeDirector } from './tipos';
import { uid } from './util';
const PRE = 'granada-incompleta-';
// Servidor de señalización: por defecto el público de PeerJS. Formato propio: host[:puerto][/ruta]
const opciones = (srv: string): PeerOptions => { if (!srv) return {}; const u = new URL((/^https?:/.test(srv) ? '' : 'https://') + srv); const seg = u.protocol === 'https:'; return { host: u.hostname, port: Number(u.port) || (seg ? 443 : 80), path: u.pathname, secure: seg }; };
export interface Sala { enviar(m: DeDirector, a?: string): void; cerrar(): void }
export type EstadoRed = 'conectando' | 'lista' | 'sin-red';
export const crearSala = (codigo: string, srv: string, al: (m: DeCliente, de: string) => void, estado: (e: EstadoRed) => void, seFue: (id: string) => void): Sala => {
  const bc = new BroadcastChannel(PRE + codigo); const con = new Map<string, DataConnection>(); let vivo = true, peer: Peer | null = null;
  bc.onmessage = e => { const m = e.data as { c?: DeCliente; de?: string }; if (m.c && m.de) al(m.c, m.de); };
  const abrir = (): void => {
    if (!vivo) return; estado('conectando'); peer = new Peer(PRE + codigo, opciones(srv)); let reint = false;
    const otra = (): void => { if (reint || !vivo) return; reint = true; estado('sin-red'); setTimeout(() => { peer?.destroy(); abrir(); }, 5000); };
    peer.on('open', () => estado('lista')); peer.on('disconnected', () => { if (vivo && !reint) { estado('sin-red'); setTimeout(() => { if (peer && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 3000); } });
    peer.on('error', e => { if (e.type !== 'peer-unavailable') otra(); });
    peer.on('connection', c => { const id = c.peer; c.on('open', () => con.set(id, c)); c.on('data', d => al(d as DeCliente, id)); c.on('close', () => { con.delete(id); seFue(id); }); });
  };
  abrir();
  return { enviar: (m, a) => { if (!a || !con.has(a)) bc.postMessage({ d: m, a }); for (const [id, c] of con) if ((!a || a === id) && c.open) c.send(m); }, cerrar: () => { vivo = false; bc.close(); peer?.destroy(); } };
};
export interface Enlace { enviar(m: DeCliente): void; cerrar(): void; id: string }
export const unirse = (codigo: string, srv: string, hola: () => DeCliente, al: (m: DeDirector) => void, estado: (e: EstadoRed) => void): Enlace => {
  const yo = uid(); const bc = new BroadcastChannel(PRE + codigo); let local = false, vivo = true, peer: Peer | null = null, c: DataConnection | null = null, t = 0;
  bc.onmessage = e => { const m = e.data as { d?: DeDirector; a?: string }; if (!m.d || (m.a && m.a !== yo)) return; if (!local) { local = true; clearTimeout(t); peer?.destroy(); estado('lista'); } al(m.d); };
  const remoto = (): void => {
    if (!vivo || local) return; estado('conectando'); peer?.destroy(); const p = peer = new Peer(opciones(srv)); let hecho = false;
    const otra = (): void => { if (hecho || !vivo || local || p !== peer) return; hecho = true; estado('sin-red'); clearTimeout(t); t = window.setTimeout(remoto, 3500); };
    p.on('open', () => { c = p.connect(PRE + codigo, { reliable: true }); c.on('open', () => { estado('lista'); c!.send(hola()); }); c.on('data', d => { if (!local) al(d as DeDirector); }); c.on('close', otra); });
    p.on('error', otra); p.on('disconnected', otra); t = window.setTimeout(() => { if (!c?.open) otra(); }, 12000);
  };
  bc.postMessage({ c: hola(), de: yo }); t = window.setTimeout(remoto, 700);
  addEventListener('pagehide', () => bc.postMessage({ c: { t: 'adios', id: yo }, de: yo }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !local && vivo && !c?.open) remoto(); });
  return { id: yo, enviar: m => { if (local) bc.postMessage({ c: m, de: yo }); else if (c?.open) c.send(m); }, cerrar: () => { vivo = false; bc.close(); peer?.destroy(); } };
};
