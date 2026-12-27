import type { DeCliente, Mesa, PJ, Publico, Tirada } from './tipos';
import { ambiente } from './audio';
import { crearEscenario } from './escenario';
import { vistaFicha } from './ficha';
import { unirse, type EstadoRed } from './red';
import { vistaReglas } from './reglas';
import { mesaDados, mostrarTirada, tarjeta, type Mano } from './tirar';
import { hoja, crearVisor } from './visor';
import { aviso, bt, h, ic, panel, poner } from './util';
export const VACIA = (): Mesa => ({ esc: { k: 'portada' }, mapa: null, vista: null, pjs: [], reloj: { fecha: '2027-01-28', min: 1290, ver: false, alba: 500 }, ayudas: [], tiradas: [], mover: true, ambiente: {} });
const TXT: Record<EstadoRed, string> = { conectando: 'Buscando la mesa', lista: 'En la mesa', 'sin-red': 'Sin conexión. Reintentando' };
export const despierta = (): void => { const f = async (): Promise<void> => { try { await navigator.wakeLock?.request('screen'); } catch { /* el navegador puede negarlo */ } }; void f(); document.addEventListener('visibilitychange', () => { if (!document.hidden) void f(); }); };
export const pantalla = (raiz: HTMLElement, codigo: string, srv: string): void => {
  document.title = 'Pantalla · La granada incompleta'; let m = VACIA(); const e = h('div.pantalla'), av = h('div.estado'), son = h('button.sonar', { type: 'button', onclick: () => { son.remove(); void document.documentElement.requestFullscreen?.().catch(() => undefined); void ambiente(m.ambiente); despierta(); } }, 'Toca para pantalla completa y sonido');
  poner(raiz, e, av, son); const esc = crearEscenario(e, { interactivo: false, mueve: () => false, alMover: () => undefined }); esc.poner(m);
  const id = unirse(codigo, srv, () => ({ t: 'hola', rol: 'pantalla', id: '', nombre: 'Pantalla' }), x => { if (x.t === 'mesa') { m = { ...m, ...x.d }; esc.poner(m); if (x.d.ambiente && !son.isConnected) void ambiente(m.ambiente); } else if (x.t === 'tirada') void mostrarTirada(x.d); }, s => { av.textContent = s === 'lista' ? '' : `${TXT[s]} ${codigo}`; }); void id;
};
export const jugador = (raiz: HTMLElement, codigo: string, srv: string, pub: Publico): void => {
  document.title = 'Jugador · La granada incompleta'; let m = VACIA(), nombre = '', pj = '', pest = 'mesa', vistas = 0; try { nombre = localStorage.getItem('nombre') ?? ''; pj = localStorage.getItem('pj-' + codigo) ?? ''; } catch { /* sin almacenamiento */ }
  const hola = (): DeCliente => ({ t: 'hola', rol: 'jugador', id: '', nombre: nombre || 'Jugador', pj }); const av = h('span.estado2'), main = h('main.pant'), nav = h('nav.barra', { 'aria-label': 'Secciones' }); const cont = h('div.jug', null, h('header.jcab', null, h('b', null, 'La granada incompleta'), av), main, nav); poner(raiz, cont);
  const escE = h('div.pantalla.mini'); const mio = (): PJ | undefined => m.pjs.find(p => p.id === pj);
  const red = unirse(codigo, srv, hola, x => { if (x.t === 'fuera') { red.cerrar(); poner(raiz, h('div.entrada', null, h('h1', null, 'Has salido de la mesa'), bt('', 'Volver', () => { location.hash = ''; }, 'claro'))); return; } if (x.t === 'tirada') { void mostrarTirada(x.d, mano()); return; } const antes = m.ayudas.length; m = { ...m, ...x.d }; if (x.d.ayudas && m.ayudas.length > antes && antes + vistas) aviso('Habéis recibido un documento'); vistas = 1; if (x.d.esc && x.d.esc.k !== 'portada' && pest !== 'mesa' && pest !== 'ficha') aviso('Hay algo nuevo en la mesa'); esc.poner(m); if (['ficha', 'ayudas', 'quien'].includes(pest) && !document.activeElement?.closest('textarea')) pinta(); botones(); }, s => { av.textContent = TXT[s]; av.className = 'estado2 ' + s; });
  const mano = (): Mano => ({ quienes: () => { const p = mio(); return p ? [{ id: p.id, n: p.n, pj: p }] : [{ id: 'yo', n: nombre || 'Jugador' }]; }, lanzar: t => { red.enviar({ t: 'tirada', d: t }); if (av.classList.contains('lista')) return; void mostrarTirada(t, mano()); }, parche: (id, d) => { if (id !== pj) return; m = { ...m, pjs: m.pjs.map(p => p.id === id ? { ...p, ...d } : p) }; red.enviar({ t: 'pj', id, d }); if (pest === 'ficha' && !('notas' in d)) pinta(); }, secreto: false });
  const esc = crearEscenario(escE, { interactivo: true, mueve: f => m.mover && !!pj && f.dueno === pj, alMover: (id, x, y) => { if (m.mapa) m.mapa.fichas = m.mapa.fichas.map(f => f.id === id ? { ...f, x, y } : f); red.enviar({ t: 'mover', ficha: id, x, y }); } }); esc.poner(m);
  const P: [string, string, string][] = [['mesa', 'Mesa', 'pantalla'], ['ficha', 'Ficha', 'reparto'], ['dados', 'Dados', 'dados'], ['ayudas', 'Papeles', 'ayudas'], ['reglas', 'Reglas', 'reglas']];
  const botones = (): void => poner(nav, P.map(([k, t, i]) => h('button', { type: 'button', class: pest === k ? 'si' : '', 'aria-current': pest === k ? 'page' : null, onclick: () => { pest = k; pinta(); botones(); } }, ic(i, 24), t, k === 'ayudas' && m.ayudas.length ? h('i.n', null, m.ayudas.length) : null)));
  const elegir = (): HTMLElement => h('div.vista', null, h('div.cab', null, h('h1', null, '¿Quién eres?')), h('label.campo', null, h('span', null, 'Tu nombre en la mesa'), h('input', { value: nombre, maxlength: 30, oninput: (e: Event) => { nombre = (e.target as HTMLInputElement).value; try { localStorage.setItem('nombre', nombre); } catch { /* */ } } })), h('div.galeria', null, (m.pjs.length ? m.pjs : pub.pjs).map(p => h('button.carta', { type: 'button', onclick: () => { pj = p.id; try { localStorage.setItem('pj-' + codigo, pj); } catch { /* */ } red.enviar(hola()); pest = 'ficha'; pinta(); botones(); } }, p.ret || p.img ? h('img', { src: p.ret || p.img, alt: '' }) : ic('persona', 80), h('div', null, h('b', null, p.n), h('span', null, p.clan), h('small', null, p.gancho))))));
  const pinta = (): void => {
    const y = main.scrollTop; main.classList.toggle('llena', pest === 'mesa'); const p = mio();
    if (pest === 'mesa') poner(main, escE); else if (pest === 'reglas') poner(main, vistaReglas()); else if (pest === 'dados') poner(main, h('div.vista', null, h('div.cab', null, h('h1', null, 'Dados')), mesaDados(mano()), h('div.registro', null, m.tiradas.map((t: Tirada) => tarjeta(t)))));
    else if (pest === 'ayudas') poner(main, h('div.vista', null, h('div.cab', null, h('h1', null, 'Papeles')), m.ayudas.length ? h('div.papeles', null, m.ayudas.map(a => h('button.papel', { type: 'button', onclick: () => { const v = crearVisor(794, 1122); v.capa.append(hoja(a.html)); panel(a.t, v.el, 'lleno'); } }, miniatura(a.html), h('span', null, a.t)))) : h('p.vacio', null, 'Todavía no tenéis ningún documento.')));
    else poner(main, p ? h('div.vista', null, vistaFicha(p, mano(), { extra: [bt('reparto', 'Cambiar de personaje', () => { pj = ''; pinta(); }, 'claro')] })) : elegir());
    main.scrollTop = y;
  };
  pinta(); botones(); despierta(); if (!pj) { pest = 'ficha'; pinta(); botones(); }
};
export const miniatura = (html: string): HTMLElement => h('div.mini', { inert: true }, hoja(html));
