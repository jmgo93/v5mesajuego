import Peer, { type DataConnection, type PeerOptions } from 'peerjs';
import type { DeCliente, DeDirector } from './tipos';
import { uid } from './util';
const PRE = 'granada-incompleta-';
// Servidor de señalización: por defecto el público de PeerJS. Formato propio: host[:puerto][/ruta]
const opciones = (srv: string): PeerOptions => { if (!srv) return {}; const u = new URL((/^https?:/.test(srv) ? '' : 'https://') + srv); const seg = u.protocol === 'https:'; return { host: u.hostname, port: Number(u.port) || (seg ? 443 : 80), path: u.pathname, secure: seg }; };
// Dos puertas por sala: la normal y la de relevo, por si el servidor aún guarda la normal para un director apagado
const puerta = (codigo: string, alt: boolean): string => PRE + codigo + (alt ? '-relevo' : '');
export interface Sala { enviar(m: DeDirector, a?: string): void; cerrar(): void }
export type EstadoRed = 'conectando' | 'lista' | 'sin-red';
interface AlSala { llega(m: DeCliente, de: string): void; estado(e: EstadoRed): void; sale(id: string): void; ocupada(): void }
export const crearSala = (codigo: string, srv: string, al: AlSala): Sala => {
  const bc = new BroadcastChannel(PRE + codigo); const con = new Map<string, DataConnection>(); const peers = new Map<boolean, Peer>(); const listas = new Set<boolean>(); let vivo = true;
  bc.onmessage = e => { const m = e.data as { c?: DeCliente; de?: string }; if (vivo && m.c && m.de) al.llega(m.c, m.de); };
  const estado = (alt: boolean, e: EstadoRed): void => { if (!vivo) return; if (e === 'lista') listas.add(alt); else listas.delete(alt); al.estado(listas.size ? 'lista' : e); };
  const abrir = (alt: boolean): void => {
    if (!vivo) return; estado(alt, 'conectando'); const peer = new Peer(puerta(codigo, alt), opciones(srv)); peers.set(alt, peer); let reint = false;
    const otra = (ms: number): void => { if (reint || !vivo) return; reint = true; estado(alt, 'sin-red'); setTimeout(() => { peer.destroy(); abrir(alt); }, ms); };
    peer.on('open', () => estado(alt, 'lista')); peer.on('disconnected', () => { if (vivo && !reint) { estado(alt, 'sin-red'); setTimeout(() => { if (vivo && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 3000); } });
    peer.on('error', e => { if (e.type === 'peer-unavailable') return; if (e.type === 'unavailable-id') { if (!alt) { al.ocupada(); if (!peers.has(true)) abrir(true); } otra(2500); } else otra(5000); });
    peer.on('connection', c => { const id = c.peer; c.on('open', () => { if (vivo) con.set(id, c); else c.close(); }); c.on('data', d => { if (vivo) al.llega(d as DeCliente, id); }); c.on('close', () => { con.delete(id); if (vivo) al.sale(id); }); });
  };
  // latido: un aparato apagado de golpe no cierra la conexión, solo deja de hablar
  const lat = setInterval(() => { for (const c of con.values()) if (c.open) c.send({ t: 'latido' }); }, 5000);
  const cerrar = (): void => { if (!vivo) return; vivo = false; clearInterval(lat); bc.postMessage({ cierra: true }); bc.close(); for (const p of peers.values()) p.destroy(); };
  bc.postMessage({ abre: true }); abrir(false); addEventListener('pagehide', cerrar);
  return { enviar: (m, a) => { if (!vivo) return; if (!a || !con.has(a)) bc.postMessage({ d: m, a }); for (const [id, c] of con) if ((!a || a === id) && c.open) c.send(m); }, cerrar };
};
export interface Enlace { enviar(m: DeCliente): void; cerrar(): void; id: string }
export const unirse = (codigo: string, srv: string, hola: () => DeCliente, al: (m: DeDirector) => void, estado: (e: EstadoRed) => void, soloFuera = false): Enlace => {
  const yo = uid(); const bc = soloFuera ? null : new BroadcastChannel(PRE + codigo); let local = false, vivo = true, alt = false, peer: Peer | null = null, c: DataConnection | null = null, t = 0, oido = 0;
  let guardia = 0; const remoto = (): void => {
    if (!vivo || local) return; clearTimeout(t); estado('conectando'); peer?.destroy(); c = null; const p = peer = new Peer(opciones(srv)); let hecho = false, probadas = 0;
    const otra = (): void => { if (hecho || !vivo || local || p !== peer) return; hecho = true; estado('sin-red'); clearTimeout(t); t = window.setTimeout(remoto, 3000); };
    const llama = (): void => { probadas++; const x = c = p.connect(puerta(codigo, alt), { reliable: true }); x.on('open', () => { if (x !== c) return; estado('lista'); x.send(hola()); clearInterval(guardia); oido = Date.now(); let vuelta = oido; guardia = window.setInterval(() => { const ya = Date.now(); if (ya - vuelta > 8000) oido = ya; vuelta = ya; if (x !== c || !vivo) clearInterval(guardia); else if (ya - oido > 16000) { clearInterval(guardia); otra(); } }, 2000); }); x.on('data', d => { oido = Date.now(); if (!local && x === c && (d as { t?: string }).t !== 'latido') al(d as DeDirector); }); x.on('close', () => { if (x === c) otra(); }); };
    p.on('open', llama); p.on('error', e => { if (e.type === 'peer-unavailable' && !c?.open) { if (!soloFuera) alt = !alt; if (probadas < 2 && !soloFuera) { llama(); return; } } otra(); }); p.on('disconnected', () => { if (!c?.open) otra(); });
    t = window.setTimeout(() => { if (!c?.open) { if (!soloFuera) alt = !alt; otra(); } }, 10000);
  };
  if (bc) bc.onmessage = e => {
    const m = e.data as { d?: DeDirector; a?: string; abre?: boolean; cierra?: boolean };
    if (m.abre) { bc.postMessage({ c: hola(), de: yo }); return; } if (m.cierra) { if (local) { local = false; estado('sin-red'); bc.postMessage({ c: hola(), de: yo }); clearTimeout(t); t = window.setTimeout(remoto, 1500); } return; }
    if (!m.d || (m.a && m.a !== yo)) return; if (!local) { local = true; clearTimeout(t); peer?.destroy(); estado('lista'); } al(m.d);
  };
  bc?.postMessage({ c: hola(), de: yo }); t = window.setTimeout(remoto, soloFuera ? 0 : 700);
  if (bc) addEventListener('pagehide', () => { if (vivo) bc.postMessage({ c: { t: 'adios', id: yo }, de: yo }); peer?.destroy(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !local && vivo && !c?.open) remoto(); });
  return { id: yo, enviar: m => { if (local) bc?.postMessage({ c: m, de: yo }); else if (c?.open) c.send(m); }, cerrar: () => { vivo = false; clearTimeout(t); clearInterval(guardia); bc?.close(); peer?.destroy(); } };
};
