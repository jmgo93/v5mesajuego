import type { Partida, PJ } from './tipos';
import { hora } from './util';
// Navegar, narrar, poner música o tirar dados no se deshace: solo lo que cambia la historia
const CAMPOS = ['hechas', 'ciudad', 'pacto', 'reloj', 'marcas', 'ayudas', 'pines', 'pjs', 'pnj', 'fichas', 'votos', 'notas', 'codice', 'mover', 'sesiones', 'niebla'] as const;
type Parte = Pick<Partida, typeof CAMPOS[number]>;
const MAX = 30;
const NOM: Record<typeof CAMPOS[number], string> = { hechas: 'escena jugada', ciudad: 'final de la ciudad', pacto: 'final del pacto', reloj: 'reloj', marcas: 'pista o plazo', ayudas: 'ayuda entregada', pines: 'lugar del mapa', pjs: 'ficha', pnj: 'ficha de PNJ', fichas: 'fichas del mapa', votos: 'votos', notas: 'notas', codice: 'códice', mover: 'permiso de mover', sesiones: 'sesión', niebla: 'niebla del mapa' };
const CPJ: Partial<Record<keyof PJ, string>> = { ansia: 'Ansia', sup: 'daño superficial', agr: 'daño agravado', fvs: 'Voluntad superficial', fva: 'Voluntad agravada', mac: 'Máculas', hum: 'Humanidad', px: 'experiencia', notas: 'notas', activo: 'en la mesa' };
const foto = (P: Partida): string => JSON.stringify(Object.fromEntries(CAMPOS.map(k => [k, P[k]])));
const igual = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const etiqueta = (a: Parte, b: Parte, nPnj: (id: string) => string): { t: string; k: string } => {
  const k = CAMPOS.find(c => !igual(a[c], b[c])) ?? 'notas';
  if (k === 'pjs') { const p = b.pjs.find(x => !igual(x, a.pjs.find(y => y.id === x.id))), v = a.pjs.find(x => x.id === p?.id); if (!p || !v) return { t: 'personajes', k }; const c = (Object.keys({ ...v, ...p }) as (keyof PJ)[]).find(x => !igual(p[x], v[x])); const n = p.n.split(' ')[0]!; const t = c && CPJ[c]; return { t: !t ? `ficha de ${n}` : typeof (p[c] ?? v[c]) === 'number' ? `${n}, ${t}: ${v[c] ?? 0} a ${p[c] ?? 0}` : `${n}, ${t}`, k: k + p.id + String(c) }; }
  if (k === 'pnj') { const i = Object.keys({ ...a.pnj, ...b.pnj }).find(x => !igual(a.pnj[x], b.pnj[x])) ?? ''; return { t: 'ficha de ' + nPnj(i), k: k + i }; }
  if (k === 'marcas') { const i = Object.keys({ ...a.marcas, ...b.marcas }).find(x => !!a.marcas[x] !== !!b.marcas[x]) ?? ''; return { t: i.includes('EVT') ? 'plazo' : 'pista', k: k + i }; }
  if (k === 'reloj') return { t: `reloj: ${hora(a.reloj.min)} a ${hora(b.reloj.min)}`, k };
  if (k === 'fichas') { const f = [...b.fichas, ...a.fichas].find(x => !igual(b.fichas.find(y => y.id === x.id), a.fichas.find(y => y.id === x.id))); return { t: f ? `mapa: ${f.n}` : NOM[k], k: k + (f?.id ?? '') }; }
  return { t: NOM[k], k };
};
export interface Historia { anota(P: Partida): boolean; atras(P: Partida): string | null; delante(P: Partida): string | null; olvida(P: Partida): void; ver(): { a?: string; d?: string } }
export const crearHistoria = (P0: Partida, nPnj: (id: string) => string): Historia => {
  interface Paso { s: string; t: string; k: string } let ult = foto(P0), at: Paso[] = [], de: Paso[] = [], cuando = 0;
  const mueve = (P: Partida, o: Paso[], d: Paso[]): string | null => { const x = o.pop(); if (!x) return null; d.push({ s: ult, t: x.t, k: x.k }); Object.assign(P, JSON.parse(x.s) as Parte); ult = x.s; cuando = 0; return x.t; };
  return {
    anota: P => { const s = foto(P); if (s === ult) return false; const e = etiqueta(JSON.parse(ult) as Parte, JSON.parse(s) as Parte, nPnj); const p = at.at(-1), seguido = !!p && p.k === e.k && Date.now() - cuando < 1200 && /^(fichas|notas|pjs.*notas)/.test(e.k); if (!seguido) at = [...at, { s: ult, ...e }].slice(-MAX); de = []; ult = s; cuando = Date.now(); return true; },
    atras: P => mueve(P, at, de), delante: P => mueve(P, de, at), olvida: P => { ult = foto(P); at = []; de = []; }, ver: () => ({ a: at.at(-1)?.t, d: de.at(-1)?.t })
  };
};
