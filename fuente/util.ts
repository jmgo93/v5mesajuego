import { ICONOS } from './iconos';
export type Hijo = Node | string | number | false | null | undefined | Hijo[];
type Atr = Record<string, unknown>;
export const h = <K extends keyof HTMLElementTagNameMap>(sel: K | `${K}.${string}`, atr?: Atr | null, ...hijos: Hijo[]): HTMLElementTagNameMap[K] => {
  const [tag, ...cls] = sel.split('.'); const e = document.createElement(tag as K);
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(atr ?? {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'html') e.innerHTML = String(v);
    else if (k === 'value') (e as unknown as HTMLInputElement).value = String(v);
    else if (k === 'style') e.setAttribute('style', String(v));
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  e.append(...plano(hijos)); return e;
};
const plano = (x: Hijo[]): (Node | string)[] => x.flatMap(y => Array.isArray(y) ? plano(y) : y === false || y === null || y === undefined ? [] : [typeof y === 'number' ? String(y) : y]);
export const ic = (n: string, s = 22): HTMLElement => h('span.ico', { style: `width:${s}px;height:${s}px`, 'aria-hidden': 'true', html: `<svg viewBox="0 0 512 512" width="${s}" height="${s}">${ICONOS[n] ?? ''}</svg>` });
export const bt = (icono: string, txt: string, f: () => void, cls = ''): HTMLButtonElement => h('button', { class: 'bt ' + cls, type: 'button', onclick: f }, icono && ic(icono, 20), h('span', null, txt));
export const poner = (e: Element, ...x: Hijo[]): void => e.replaceChildren(...plano(x));
export const uid = (): string => [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(36)).join('').slice(0, 9);
export const lim = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const hora = (m: number): string => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((m % 60) + 60) % 60).padStart(2, '0')}`;
export const aviso = (t: string): void => {
  document.querySelector('.aviso')?.remove(); const e = h('div.aviso', { role: 'status' }, t); document.body.append(e); setTimeout(() => e.remove(), 3200);
};
export const panel = (titulo: string, cuerpo: Hijo, cls = ''): (() => void) => {
  const antes = document.activeElement as HTMLElement | null;
  const cerrar = (): void => { d.remove(); antes?.focus?.(); };
  const d = h('div.velo', { onclick: (e: MouseEvent) => { if (e.target === d) cerrar(); } },
    h('div', { class: 'panel ' + cls, role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, h('header', null, h('h2', null, titulo), h('button.x', { 'aria-label': 'Cerrar', type: 'button', onclick: cerrar }, ic('cruz', 18))), h('div.cuerpo', null, cuerpo)));
  cierres.set(d, cerrar); document.body.append(d); d.querySelector<HTMLElement>('button.x')?.focus(); return cerrar;
};
const cierres = new WeakMap<Element, () => void>();
addEventListener('keydown', e => { if (e.key !== 'Escape') return; const v = [...document.querySelectorAll('.velo')].at(-1); if (v) cierres.get(v)?.(); else document.querySelector('.resultado')?.remove(); });
export const confirmar = (t: string, si: string, f: () => void): void => {
  const c = panel(t, h('div.fila', null, bt('', si, () => { c(); f(); }, 'rojo'), bt('', 'Volver', () => c())), 'chico');
};
export const bajar = (nombre: string, datos: Blob): void => { const a = h('a', { href: URL.createObjectURL(datos), download: nombre }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
export const pedirArchivo = (acepta: string, varios = false): Promise<File[]> => new Promise(ok => { const i = h('input', { type: 'file', accept: acepta, multiple: varios, onchange: () => ok([...(i.files ?? [])]) }); i.click(); });
export const imagenReducida = async (f: File, max: number, cuadrada = false): Promise<{ src: string; w: number; h: number }> => {
  const b = await createImageBitmap(f); const l = Math.min(b.width, b.height); const [sw, sh] = cuadrada ? [l, l] : [b.width, b.height]; const k = Math.min(1, max / Math.max(sw, sh));
  const c = h('canvas', { width: Math.round(sw * k), height: Math.round(sh * k) });
  c.getContext('2d')!.drawImage(b, (b.width - sw) / 2, cuadrada ? Math.min((b.height - sh) / 2, b.height * .08) : 0, sw, sh, 0, 0, c.width, c.height);
  return { src: c.toDataURL('image/jpeg', .84), w: c.width, h: c.height };
};
