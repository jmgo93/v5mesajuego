import { aviso, bt, h, panel, poner } from './util';
import qr from 'qrcode-generator';
// ---- instalación: pregunta una vez a quien no la tiene; si dice que no, espera dos semanas
interface Aviso extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
const K = 'instalar-no', KI = 'instalada', ESPERA = 14 * 864e5; const lee = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } }; const pon = (k: string, v: string | null): void => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };
const ua = navigator.userAgent, esIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), esAndroid = /Android/.test(ua), esSafariMac = /Macintosh/.test(ua) && !esIOS && /Version\/1[7-9]|Version\/[2-9]\d/.test(ua) && !/Chrom/.test(ua);
export const comoApp = (): boolean => matchMedia('(display-mode: standalone), (display-mode: fullscreen) and (not (display-mode: browser))').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
let ev: Aviso | null = null; const oyentes = new Set<() => void>(); const cambia = (): void => oyentes.forEach(f => f());
type Modo = 'directo' | 'pasos' | null;
const modo = (): Modo => comoApp() ? null : ev ? 'directo' : esIOS || esSafariMac || (esAndroid && /Firefox/.test(ua)) ? 'pasos' : null;
const PASOS = (): string[] => esIOS ? ['Toca Compartir, el cuadrado con una flecha hacia arriba.', 'Elige «Añadir a pantalla de inicio».', 'Toca «Añadir». Después ábrela desde su icono.'] : esAndroid ? ['Abre el menú de tres puntos.', 'Elige «Instalar» o «Añadir a pantalla de inicio».', 'Ábrela desde su icono.'] : ['Abre el menú Archivo de Safari.', 'Elige «Añadir al Dock».', 'Ábrela desde el Dock.'];
export const instala = async (): Promise<void> => {
  if (ev) { const e = ev; ev = null; quita(); await e.prompt(); const r = await e.userChoice; if (r.outcome === 'dismissed') pon(K, String(Date.now())); cambia(); return; }
  panel('Instalar la aplicación', h('div', null, h('ol.pasosi', null, PASOS().map(p => h('li', null, p))), esIOS ? h('p.nota', null, 'En iPhone y iPad la aplicación instalada guarda sus datos aparte. La primera vez tendrás que escribir el código de la sala, o la clave si diriges.') : ''), 'chico');
};
let barra: HTMLElement | null = null; const quita = (): void => { barra?.remove(); barra = null; };
const pregunta = (): void => { if (barra || !modo() || Date.now() - Number(lee(K) ?? 0) < ESPERA) return; barra = h('aside.instala', { role: 'region', 'aria-label': 'Instalar la aplicación' }, h('img', { src: 'iconos/icono-192.png', alt: '', width: 48, height: 48 }), h('div', null, h('b', null, 'No tienes instalada la aplicación'), h('p', null, 'Con ella ocupa toda la pantalla y se abre sin conexión. ¿La instalas?')), h('div.fila', null, bt('guardar', modo() === 'directo' ? 'Instalar' : 'Ver cómo', () => { quita(); void instala(); }, 'rojo'), bt('', 'Ahora no', () => { pon(K, String(Date.now())); quita(); }, 'claro'))); document.body.append(barra); };
export const vigilaInstalacion = (preguntar: boolean): void => {
  if (comoApp()) { pon(KI, '1'); return; }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e as Aviso; pon(KI, null); cambia(); if (preguntar) pregunta(); });
  addEventListener('appinstalled', () => { ev = null; pon(KI, '1'); quita(); cambia(); aviso('Instalada. Ábrela desde su icono'); });
  if (preguntar && modo() === 'pasos') setTimeout(pregunta, 2500);
};
/** Botón que solo existe mientras se puede instalar. */
export const botonInstalar = (): HTMLElement => { const c = h('span.bi'); const pi = (): void => { poner(c, modo() ? bt('guardar', 'Instalar', () => void instala(), 'claro') : lee(KI) && !comoApp() ? h('small', null, 'Ya la tienes instalada: ábrela desde su icono.') : ''); }; pi(); oyentes.add(pi); return c; };
// ---- compartir
export const urlApp = (): string => location.href.split('#')[0]!;
const verQr = (t: string): HTMLElement => { const q = qr(0, 'M'); q.addData(t); q.make(); return h('div.qr', { html: q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) }); };
export const copiar = async (t: string): Promise<void> => { try { await navigator.clipboard.writeText(t); aviso('Enlace copiado'); } catch { aviso('Copia el enlace a mano'); } };
export const comparte = async (titulo: string, texto: string, url: string): Promise<void> => {
  const d = { title: titulo, text: texto, url }; if (navigator.share && (!navigator.canShare || navigator.canShare(d))) { try { await navigator.share(d); return; } catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return; } }
  panel('Compartir', h('div.compa', null, verQr(url), h('div', null, h('p', null, texto), h('code', null, url), bt('guardar', 'Copiar enlace', () => void copiar(url), 'rojo'))), 'chico');
};
export const botonCompartir = (t: string, titulo: string, texto: string, url: () => string, cls = 'claro'): HTMLElement => bt('flecha2', t, () => void comparte(titulo, texto, url()), cls);
// ---- entregar un archivo, también dentro de la aplicación instalada en iPhone
export const entrega = async (nombre: string, b: Blob): Promise<void> => { if (esIOS && comoApp()) { const f = new File([b], nombre, { type: b.type }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return; } } } const a = h('a', { href: URL.createObjectURL(b), download: nombre }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
// ---- última mesa
interface Ultima { r: 'jugador' | 'pantalla'; c: string; s: string }
export const recuerda = (u: Ultima): void => pon('ultima', JSON.stringify(u)); export const ultima = (): Ultima | null => { try { const u = JSON.parse(lee('ultima') ?? 'null') as Ultima | null; return u && /^[A-Z0-9]{6,12}$/.test(u.c) && ['jugador', 'pantalla'].includes(u.r) ? u : null; } catch { return null; } };
