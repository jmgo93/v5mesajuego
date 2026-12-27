import type { DeCliente, Director, Partida, Version } from './tipos';
import { abrirCopia, cargarAjena, cerrarCopia, copiaAjena, cuando, guardarAjena, llaveCopia, ponerPunto, versionAjena } from './copias';
import { leer } from './guardado';
import { unirse, type EstadoRed } from './red';
import { aviso, bt, confirmar, h, hora, ic, poner } from './util';
/** Segundo dispositivo: recibe la partida cifrada y puede tomar el mando. */
export const reserva = async (raiz: HTMLElement, D: Director, codigo: string, srv: string, dirige: (P: Partida) => void): Promise<void> => {
  document.title = 'Reserva · La granada incompleta'; const k = await llaveCopia(D.copia); await cargarAjena(codigo); let P: Partida | null = null, red: EstadoRed = 'conectando', hecho = false, espera = 0; { const a = copiaAjena(); if (a) P = await abrirCopia(a.b, k); }
  const toma = async (): Promise<void> => { if (hecho || !P) return; hecho = true; clearTimeout(espera); en.cerrar(); const mia = await leer<Partida>('partida'); if (mia) await ponerPunto(mia, mia.sala === codigo ? 'Antes del relevo' : `Otra partida, sala ${mia.sala}`); history.replaceState(null, '', '#director'); dirige({ ...P, sala: codigo, g: P.g + 1, n: 0, ts: Date.now() }); };
  const pide = async (): Promise<void> => {
    if (!P) return; if (red !== 'lista') { confirmar('El director no responde. ¿Tomas el mando con la última copia?', 'Tomar el mando', () => void toma()); return; }
    confirmar('El otro dispositivo dejará de dirigir. ¿Tomas el mando?', 'Tomar el mando', () => { void (async () => { en.enviar({ t: 'relevo', b: await cerrarCopia({ ...P!, sala: codigo, g: P!.g + 1 }, k) }); b.disabled = true; est.textContent = 'Pidiendo el relevo'; espera = window.setTimeout(() => { b.disabled = false; pinta(); confirmar('No ha contestado. ¿Tomas el mando igualmente?', 'Tomar el mando', () => void toma()); }, 6000); })(); });
  };
  const est = h('p.redtxt', { role: 'status' }), det = h('p'), b = bt('corona', 'Tomar el mando', () => void pide(), 'rojo grande');
  const pinta = (): void => { est.textContent = red === 'lista' ? 'Conectada con el director. La partida se copia aquí sola' : red === 'conectando' ? 'Buscando al director' : 'El director no responde. Se sigue intentando'; b.disabled = !P; const e = P && D.esc.find(x => x.id === P!.escena); det.textContent = P ? `Última copia: ${cuando(P.ts)}. ${e?.t ?? ''}, ${hora(P.reloj.min)} en la ficción.` : 'Todavía no hay ninguna copia de esta sala.'; };
  poner(raiz, h('div.entrada', null, ic('corona', 60), h('h1', null, 'Director de reserva'), h('p.sub', null, 'Sala ' + codigo), est, det, b, h('p.nota', null, 'Deja esta ventana abierta durante la partida. Si el dispositivo que dirige se apaga, toma el mando desde aquí: las pantallas y los jugadores se reconectan solos.'), bt('', 'Salir', () => { location.hash = ''; }, 'claro'))); pinta();
  const en = unirse(codigo, srv, () => ({ t: 'hola', rol: 'reserva', id: '', nombre: 'Reserva', cop: versionAjena() }), x => {
    if (x.t === 'fuera') { en.cerrar(); red = 'sin-red'; pinta(); aviso('El director ha desconectado esta reserva'); return; } if (x.t === 'pide') { const a = copiaAjena(); if (a) en.enviar({ t: 'copia', b: a.b }); return; }
    if (x.t !== 'copia') return; void abrirCopia(x.b, k).then(q => { if (!q || hecho || q.sala !== codigo) return; if (guardarAjena({ g: q.g, n: q.n, ts: q.ts }, x.b)) P = q; pinta(); if (x.fin) void toma(); });
  }, e => { red = e; if (!hecho) pinta(); });
};
/** Al chocar con otro director en la misma sala: gana el mandato más alto; si empatan, quien ya tenía la sala. */
export const consulta = (codigo: string, srv: string, yo: string, mia: () => Partida, k: CryptoKey, pierdo: () => void): (() => void) => {
  const v = (): Version => ({ g: mia().g, n: mia().n, ts: mia().ts }); const e = unirse(codigo, srv, (): DeCliente => ({ t: 'hola', rol: 'reserva', id: yo, nombre: 'Otro director', cop: v() }), x => { if (x.t !== 'copia') return; void abrirCopia(x.b, k).then(async q => { if (!q || q.sala !== codigo) return; if (q.g >= mia().g) { fin(); pierdo(); } else e.enviar({ t: 'relevo', b: await cerrarCopia(mia(), k) }); }); }, () => undefined, true);
  const t = window.setTimeout(() => fin(), 20000); const fin = (): void => { clearTimeout(t); e.cerrar(); }; return fin;
};
