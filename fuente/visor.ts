import type { Ficha, MapaPub, Pin, Vista } from './tipos';
import { h, ic, lim } from './util';
// Visor con desplazamiento, rueda y pellizco. La vista se guarda en fracciones para que encaje en cualquier pantalla.
export interface Visor { el: HTMLElement; capa: HTMLElement; vista(): Vista; ir(v: Vista | null, suave?: boolean): void; alMover?: (v: Vista) => void; k(): number; tam(w: number, h: number): void }
export const crearVisor = (w: number, alto: number, mover = true, llenar = false): Visor => {
  const capa = h('div.capa'); const el = h('div.visor', mover ? { tabindex: '0', role: 'application', 'aria-label': 'Imagen ampliable. Usa la rueda, dos dedos o las teclas + y −' } : null, capa); let v: Vista = { x: .5, y: .5, k: 1 }; let W = w, H = alto, auto = true;
  const base = (): number => Math.min(el.clientWidth / W, el.clientHeight / H) || .1;
  const pinta = (): void => { if (auto && mover && el.clientWidth) v = { x: .5, y: .5, k: lim(Math.max(el.clientWidth / W, el.clientHeight / H) / base() * (llenar && el.clientWidth < 700 ? 1 : 0), 1, 3) }; const s = base() * v.k; capa.style.width = W + 'px'; capa.style.height = H + 'px'; capa.style.transform = `translate(${el.clientWidth / 2 - v.x * W * s}px,${el.clientHeight / 2 - v.y * H * s}px) scale(${s})`; capa.style.setProperty('--inv', String(1 / s)); };
  const cambia = (): void => { auto = false; v = { x: lim(v.x, 0, 1), y: lim(v.y, 0, 1), k: lim(v.k, 1, 12) }; if (v.k <= 1.001) v = { x: .5, y: .5, k: 1 }; pinta(); vis.alMover?.(v); };
  const zoom = (f: number, px?: number, py?: number): void => { const r = el.getBoundingClientRect(), dx = (px ?? r.left + r.width / 2) - r.left - r.width / 2, dy = (py ?? r.top + r.height / 2) - r.top - r.height / 2; const s0 = base() * v.k; const k = lim(v.k * f, 1, 12), s1 = base() * k; v = { k, x: v.x + dx / W * (1 / s0 - 1 / s1), y: v.y + dy / H * (1 / s0 - 1 / s1) }; cambia(); };
  if (mover) {
    const pt = new Map<number, { x: number; y: number }>();
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
    el.addEventListener('pointerdown', e => { if ((e.target as Element).closest('.ficha,.pin,button')) return; el.setPointerCapture(e.pointerId); pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    el.addEventListener('pointermove', e => {
      const a = pt.get(e.pointerId); if (!a) return; const s = base() * v.k;
      if (pt.size === 1) { v = { ...v, x: v.x - (e.clientX - a.x) / (W * s), y: v.y - (e.clientY - a.y) / (H * s) }; cambia(); }
      else if (pt.size === 2) { const o = [...pt].find(([i]) => i !== e.pointerId)![1]; const d0 = Math.hypot(a.x - o.x, a.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (d0 > 8) zoom(d1 / d0, (e.clientX + o.x) / 2, (e.clientY + o.y) / 2); }
      pt.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    const fin = (e: PointerEvent): void => { pt.delete(e.pointerId); }; el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
    el.addEventListener('dblclick', e => { if (!(e.target as Element).closest('.ficha,.pin,button')) zoom(v.k > 5 ? .05 : 2, e.clientX, e.clientY); });
    el.addEventListener('keydown', e => { const t: Record<string, () => void> = { '+': () => zoom(1.3), '-': () => zoom(1 / 1.3), '0': () => { v = { x: .5, y: .5, k: 1 }; cambia(); }, ArrowLeft: () => { v.x -= .06 / v.k; cambia(); }, ArrowRight: () => { v.x += .06 / v.k; cambia(); }, ArrowUp: () => { v.y -= .06 / v.k; cambia(); }, ArrowDown: () => { v.y += .06 / v.k; cambia(); } }; if (e.target === el && t[e.key]) { e.preventDefault(); t[e.key]!(); } });
    el.append(h('div.zooms', null, h('button', { type: 'button', 'aria-label': 'Acercar', onclick: () => zoom(1.4) }, '+'), h('button', { type: 'button', 'aria-label': 'Alejar', onclick: () => zoom(1 / 1.4) }, '−'), h('button', { type: 'button', 'aria-label': 'Ver entero', onclick: () => { v = { x: .5, y: .5, k: 1 }; cambia(); } }, ic('ampliar', 18))));
  }
  new ResizeObserver(pinta).observe(el);
  const vis: Visor = { el, capa, vista: () => v, k: () => base() * v.k, tam: (a, b) => { W = a; H = b; pinta(); }, ir: (n, suave) => { auto = !n; v = n ?? { x: .5, y: .5, k: 1 }; capa.classList.toggle('suave', !!suave); pinta(); } }; return vis;
};
export interface OpMapa { mueve(f: Ficha): boolean; alMover(id: string, x: number, y: number, fin: boolean): void; alTocar?(f: Ficha, e: HTMLElement): void; alPin?(p: Pin): void; sobre?: HTMLElement; pinVisible?(id: string): boolean }
export const crearMapa = (op: OpMapa, interactivo = true): Visor & { poner(m: MapaPub): void } => {
  const vis = crearVisor(100, 100, interactivo, true); let act = '', m: MapaPub | null = null; const img = h('img.fondo', { alt: '', draggable: 'false' }), fs = h('div.fichas'), cr = h('div.credito'); vis.capa.append(img, ...(op.sobre ? [op.sobre] : []), fs); vis.el.append(cr); const els = new Map<string, HTMLElement>(); const tirando = new Set<string>();
  const nueva = (f: Ficha): HTMLElement => {
    const e = h('button.ficha', { type: 'button', 'data-id': f.id }); let ini: { x: number; y: number; fx: number; fy: number; mov: boolean } | null = null; const act_ = (): Ficha | undefined => m?.fichas.find(x => x.id === f.id);
    e.addEventListener('pointerdown', ev => { const a = act_(); if (!a) return; ev.stopPropagation(); e.setPointerCapture(ev.pointerId); ini = { x: ev.clientX, y: ev.clientY, fx: a.x, fy: a.y, mov: false }; });
    const pos = (ev: PointerEvent): [number, number] => [lim(ini!.fx + (ev.clientX - ini!.x) / vis.k() / m!.w, 0, 1), lim(ini!.fy + (ev.clientY - ini!.y) / vis.k() / m!.h, 0, 1)]; let ult = 0;
    e.addEventListener('pointermove', ev => { const a = act_(); if (!ini || !a || !op.mueve(a)) return; if (!ini.mov && Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y) < 5) return; ini.mov = true; tirando.add(f.id); e.classList.add('tira'); const [x, y] = pos(ev); e.style.left = x * 100 + '%'; e.style.top = y * 100 + '%'; if (performance.now() - ult > 90) { ult = performance.now(); op.alMover(f.id, x, y, false); } });
    e.addEventListener('pointerup', ev => { const a = act_(); if (!ini || !a) return; const mv = ini.mov; if (mv) { const [x, y] = pos(ev); ini = null; tirando.delete(f.id); e.classList.remove('tira'); op.alMover(f.id, x, y, true); } else { ini = null; op.alTocar?.(a, e); } });
    e.addEventListener('pointercancel', () => { ini = null; tirando.delete(f.id); e.classList.remove('tira'); });
    e.addEventListener('keydown', ev => { const a = act_(); const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[ev.key]; if (a && d && op.mueve(a)) { ev.preventDefault(); ev.stopPropagation(); op.alMover(a.id, lim(a.x + d[0]! * .01, 0, 1), lim(a.y + d[1]! * .01, 0, 1), true); } if ((ev.key === 'Enter' || ev.key === ' ') && a) { ev.preventDefault(); op.alTocar?.(a, e); } }); return e;
  };
  return Object.assign(vis, { poner: (n: MapaPub): void => {
    m = n; if (act === n.id && img.getAttribute('src') !== n.src) { if (n.src) img.src = n.src; else img.removeAttribute('src'); } if (act !== n.id) { act = n.id; if (n.src) img.src = n.src; else img.removeAttribute('src'); vis.tam(n.w, n.h); vis.ir(null); els.clear(); fs.replaceChildren(); } cr.textContent = n.credito;
    fs.querySelectorAll('.pin').forEach(p => p.remove());
    for (const p of n.pines) fs.prepend(h('button', { class: 'pin' + (op.pinVisible && !op.pinVisible(p.id) ? ' velado' : ''), type: 'button', style: `left:${p.x * 100}%;top:${p.y * 100}%`, onclick: () => op.alPin?.(p), tabindex: op.alPin ? '0' : '-1' }, h('i'), h('span', null, p.n)));
    for (const [id, e] of els) if (!n.fichas.some(f => f.id === id)) { e.remove(); els.delete(id); }
    for (const f of n.fichas) { let e = els.get(f.id); if (!e) { e = nueva(f); els.set(f.id, e); fs.append(e); } if (!tirando.has(f.id)) { e.style.left = f.x * 100 + '%'; e.style.top = f.y * 100 + '%'; } e.className = 'ficha' + (f.oculta ? ' oculta' : '') + (f.dueno ? ' pj' : '') + (op.mueve(f) ? ' mueve' : ''); const sig = f.n + f.img.length; if (e.dataset.sig !== sig) { e.dataset.sig = sig; e.setAttribute('aria-label', f.n); e.replaceChildren(f.img ? h('img', { src: f.img, alt: '', draggable: 'false' }) : ic('persona', 34), h('span', null, f.n)); } }
  } });
};
export const hoja = (html: string): HTMLElement => { const d = h('div.hoja', { html }); d.style.width = '794px'; return d; };
