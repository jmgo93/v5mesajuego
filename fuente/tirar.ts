import type { PJ, Pnj, Tirada } from './tipos';
import { d10, leerTirada, rodar, tirar, exitos } from './dados';
import { ATRS, FISICO, HABS } from './reglas';
import { aviso, bt, h, ic, lim, panel, uid } from './util';
export interface Quien { id: string; n: string; pj?: PJ; pnj?: Pnj }
export interface Mano { quienes(): Quien[]; lanzar(t: Tirada): void; parche(id: string, d: Partial<PJ>): void; secreto: boolean }
export const impedido = (p: PJ, atr: string): number => { const s = (p.sup ?? 0) + (p.agr ?? 0) >= p.sal, f = (p.fvs ?? 0) + (p.fva ?? 0) >= p.fv; return (FISICO.has(atr) ? s : f) ? -2 : 0; };
export const nueva = (q: string, que: string, total: number, ansia: number, dif: number, op?: { q: string; ex: number }): Tirada => { const n = Math.max(1, total), a = lim(ansia, 0, n); return { id: uid(), q, que, n: tirar(n - a), a: tirar(a), dif, op, ts: Date.now() }; };
// Resultado en pantalla, con repetición por Fuerza de Voluntad
export const tarjeta = (t: Tirada, alRepetir?: (sel: number[]) => void): HTMLElement => {
  const l = leerTirada(t); const sel = new Set<number>(t.n.map((v, i) => [v, i] as const).filter(([v]) => v < 6).slice(0, 3).map(x => x[1]));
  const dado = (v: number, a: boolean, i: number): HTMLElement => { const cl = `d ${a ? 'ansia' : ''} ${v === 10 ? 'diez' : v >= 6 ? 'ok' : ''} ${a && v === 1 ? 'uno' : ''}`; if (a || !alRepetir) return h('span', { class: cl }, v); const b = h('button', { class: cl + (sel.has(i) ? ' sel' : ''), type: 'button', 'aria-pressed': String(sel.has(i)), onclick: () => { if (sel.has(i)) sel.delete(i); else if (sel.size < 3) sel.add(i); b.classList.toggle('sel', sel.has(i)); b.setAttribute('aria-pressed', String(sel.has(i))); } }, v); return b; };
  return h('div', { class: 'tirada ' + l.tipo }, h('p.quien', null, h('b', null, t.q), t.que ? ' · ' + t.que : '', t.secreta && ' · en secreto', t.rep && ' · repetida'), h('p.res', null, l.txt), h('p.det', null, l.det), h('div.ds', null, t.n.map((v, i) => dado(v, false, i)), t.a.map((v, i) => dado(v, true, i))), alRepetir && t.n.length > 0 && h('div.fila', null, bt('cerebro', 'Repetir los marcados (1 FV)', () => alRepetir([...sel]), 'claro'), h('small', null, 'Hasta tres dados normales')));
};
export const mostrarTirada = async (t: Tirada, m?: Mano): Promise<void> => {
  document.querySelector('.resultado')?.remove(); const anim = rodar(t); await Promise.race([anim, new Promise(r => setTimeout(r, 6000))]);
  document.querySelector('.resultado')?.remove(); const quien = m?.quienes().find(q => q.n === t.q); const p = quien?.pj; const puede = m && !t.rep && !t.que.startsWith('Control') && !t.que.startsWith('Remordimiento') && (p ? (p.fvs ?? 0) + (p.fva ?? 0) < p.fv : !!quien?.pnj);
  const cierra = (): void => caja.remove();
  const caja = h('div.resultado', { role: 'status' }, tarjeta(t, puede ? s => { if (!s.length) return aviso('Marca al menos un dado'); const n = t.n.map((v, i) => s.includes(i) ? d10() : v); if (p) m!.parche(p.id, { fvs: (p.fvs ?? 0) + 1 }); cierra(); m!.lanzar({ ...t, id: uid(), n, rep: true, ts: Date.now() }); } : undefined), h('button.x', { 'aria-label': 'Cerrar resultado', type: 'button', onclick: cierra }, ic('cruz', 16)));
  document.body.append(caja); setTimeout(cierra, puede ? 25000 : 9000);
};
export const enardecer = (m: Mano, q: Quien, veces = 1): void => { const p = q.pj; const t: Tirada = { id: uid(), q: q.n, que: 'Control de Enardecimiento', n: [], a: tirar(veces), dif: 0, ts: Date.now(), secreta: m.secreto }; const mal = t.a.filter(x => x < 6).length; const ansia = p?.ansia ?? 0; m.lanzar(t); if (p && mal) { m.parche(p.id, { ansia: Math.min(5, ansia + mal) }); setTimeout(() => aviso(ansia + mal > 5 ? `${p.n}: el Ansia pasaría de 5. Frenesí de hambre, o Letargo si acaba de despertar` : `${p.n}: el Ansia sube a ${ansia + mal}`), 2600); } };
export interface Pre { quien?: string; atr?: string[]; hab?: string[]; dif?: number; contra?: number; que?: string; total?: number }
export const mesaDados = (m: Mano, pre: Pre = {}): HTMLElement => {
  const qs = m.quienes(); let q = qs.find(x => x.id === pre.quien) ?? qs[0], atr = pre.atr?.[0] ?? '', hab = pre.hab?.[0] ?? '', mod = 0, dif = pre.dif ?? 0, contra = pre.contra ?? 0, libre = pre.total ?? 5, ansia = 0, sec = false, modo: 'rasgos' | 'libre' = pre.total ? 'libre' : q?.pj || pre.atr ? 'rasgos' : 'libre'; const e = h('div.dadera');
  const cont = (t: string, v: number, min: number, max: number, f: (n: number) => void): HTMLElement => h('div.cont', null, h('span', null, t), h('div', null, h('button', { type: 'button', 'aria-label': `Menos: ${t}`, onclick: () => { f(lim(v - 1, min, max)); pinta(); } }, '−'), h('output', null, v), h('button', { type: 'button', 'aria-label': `Más: ${t}`, onclick: () => { f(lim(v + 1, min, max)); pinta(); } }, '+')));
  const total = (): [number, string] => { if (modo === 'libre' || !q) return [libre + mod, '']; const p = q.pj; const at = p?.at ?? q.pnj?.at ?? {}; const a = at[atr] ?? 0, b = p?.hab[hab] ?? 0, i = p && atr ? impedido(p, atr) : 0; return [Math.max(1, a + b + mod + i), [atr && `${atr} ${a}`, hab && `${hab} ${b}`, mod && `${mod > 0 ? '+' : ''}${mod}`, i && 'impedido −2'].filter(Boolean).join(' · ')]; };
  const chips = (l: string[], v: string, f: (s: string) => void, val: (s: string) => number): HTMLElement => h('div.chips', null, l.map(x => h('button', { type: 'button', class: 'chip' + (x === v ? ' si' : ''), 'aria-pressed': String(x === v), onclick: () => { f(x === v ? '' : x); pinta(); } }, x, h('i', null, val(x) || '')))) as HTMLElement;
  const pinta = (): void => {
    const [n, det] = total(), p = q?.pj; ansia = p && modo === 'rasgos' ? Math.min(p.ansia ?? 2, n) : ansia; const suger = pre.atr?.length || pre.hab?.length;
    e.replaceChildren(
      h('div.quienes', null, qs.map(x => h('button', { type: 'button', class: 'cara' + (x === q ? ' si' : ''), 'aria-pressed': String(x === q), onclick: () => { q = x; if (x.pj) { modo = 'rasgos'; } else { modo = pre.atr ? 'rasgos' : 'libre'; ansia = 0; } pinta(); } }, x.pj?.img || x.pnj ? h('img', { src: x.pj?.img ?? `img/r/t-${x.id.toLowerCase()}.jpg`, alt: '' }) : ic('persona', 30), h('span', null, x.n.split(' ')[0]!)))),
      q?.pnj && q.pnj.res.length ? h('div', null, h('h3', null, 'Reservas'), h('div.chips', null, q.pnj.res.map(([a, b]) => h('button', { type: 'button', class: 'chip', onclick: () => { modo = 'libre'; libre = b; pre.que = a; pinta(); } }, a, h('i', null, b))))) : '',
      h('div.pest', null, (['rasgos', 'libre'] as const).map(x => h('button', { type: 'button', class: modo === x ? 'si' : '', onclick: () => { modo = x; pinta(); } }, x === 'rasgos' ? 'Atributo + Habilidad' : 'Dados sueltos'))),
      modo === 'rasgos' ? h('div', null, suger ? h('p.nota', null, 'La escena propone: ' + [pre.atr?.join(' o '), pre.hab?.join(' o ')].filter(Boolean).join(' + ')) : '', chips(ATRS, atr, s => { atr = s; }, x => (p?.at ?? q?.pnj?.at ?? {})[x] ?? 0), chips(HABS, hab, s => { hab = s; }, x => p?.hab[x] ?? 0)) : h('div.conts', null, cont('Dados', libre, 1, 25, x => { libre = x; }), cont('De Ansia', ansia, 0, 5, x => { ansia = x; })),
      h('div.conts', null, cont('Dificultad', dif, 0, 12, x => { dif = x; contra = 0; }), cont('Contra reserva', contra, 0, 20, x => { contra = x; dif = 0; }), cont('Modificador', mod, -9, 9, x => { mod = x; })),
      h('div.pie', null, h('div.suma', null, h('b', null, n), h('span', null, n === 1 ? 'dado' : 'dados', ansia ? `, ${Math.min(ansia, n)} de Ansia` : ''), det && h('small', null, det)), m.secreto && h('label.ck', null, h('input', { type: 'checkbox', checked: sec, onchange: (x: Event) => { sec = (x.target as HTMLInputElement).checked; } }), 'En secreto'),
        bt('dados', 'Tirar', () => { const op = contra ? { q: 'la oposición', ex: exitos(tirar(contra), []) } : undefined; const que = modo === 'rasgos' ? [atr, hab].filter(Boolean).join(' + ') : pre.que ?? ''; const t = nueva(q?.n ?? 'Mesa', que, n, ansia, dif, op); t.secreta = sec; document.querySelector('.velo')?.remove(); m.lanzar(t); }, 'rojo grande')),
      p ? h('div.fila', null, bt('fuego', 'Enardecer', () => { document.querySelector('.velo')?.remove(); enardecer(m, q!); }, 'claro'), bt('rotura', 'Remordimiento', () => { document.querySelector('.velo')?.remove(); m.lanzar({ id: uid(), q: q!.n, que: 'Remordimiento', n: tirar(Math.max(1, 10 - p.hum - (p.mac ?? 0))), a: [], dif: 1, ts: Date.now() }); }, 'claro')) : ''
    );
  };
  pinta(); return e;
};
export const abrirDados = (m: Mano, pre: Pre = {}): void => { panel('Tirar dados', mesaDados(m, pre), 'ancho'); };
