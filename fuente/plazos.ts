import type { Dato, Director, Escena, Partida, Reloj } from './tipos';
import { fechaLarga } from './escenario';
import { hora } from './util';
// Todo se mide en minutos absolutos de la ficción
export const absoluto = (fecha: string, min = 0): number => Date.parse(fecha + 'T00:00Z') / 60000 + min;
export const marca = (s: string): number => Date.parse(s.replace(' ', 'T') + 'Z') / 60000;
export const ahoraMin = (r: Reloj): number => absoluto(r.fecha, r.min);
export const aReloj = (m: number): { fecha: string; min: number } => ({ fecha: new Date(m * 60000).toISOString().slice(0, 10), min: ((m % 1440) + 1440) % 1440 });
const DIA = 1440;
/** Horas del módulo para Granada: amanecer y anochecer de cada arco. */
export const alba = (f: string): number => f.startsWith('2027-05') ? 418 : f.startsWith('2027-03') ? 462 : 500;
export const ocaso = (f: string): number => f.startsWith('2027-05') ? 1282 : f.startsWith('2027-03') ? 1150 : 1115;
export const INICIO: Record<number, string> = { 1: '2027-01-28 21:30', 2: '2027-03-03 20:00', 3: '2027-05-24 22:00', 4: '2027-01-28 00:45' };
export const nomArco = (a: number): string => a === 4 ? 'Prólogo' : `Arco ${a}`;
export const deDia = (r: Reloj): boolean => r.min >= r.alba && r.min < ocaso(r.fecha);
export const proximaNoche = (r: Reloj): { fecha: string; min: number } => { const o = ocaso(r.fecha); if (r.min < o) return { fecha: r.fecha, min: o }; const f = aReloj(absoluto(r.fecha, DIA)).fecha; return { fecha: f, min: ocaso(f) }; };
export const lapso = (m: number): string => { const a = Math.abs(Math.round(m)); const d = Math.floor(a / DIA), h = Math.floor(a % DIA / 60), n = a % 60; if (d) return `${d} ${d === 1 ? 'día' : 'días'}${h ? ` y ${h} h` : ''}`; return h ? `${h} h${n ? ` ${n} min` : ''}` : `${n} min`; };
export const arcoDe = (r: Reloj): number => { const a = ahoraMin(r); return a < marca('2027-01-28 12:00') ? 4 : a >= marca(INICIO[3]!) - 3 * DIA ? 3 : a >= marca(INICIO[2]!) - 3 * DIA ? 2 : 1; };
export const NO = 'no:';
const decidido = (P: Partida, e: Dato): boolean => !!P.marcas[e.id] || !!P.marcas[NO + e.id];
const arcoEvt = (e: Dato): number => Number(e.id[4]);
export const pendientes = (D: Director, P: Partida): Dato[] => { const a = ahoraMin(P.reloj), n = arcoDe(P.reloj); return D.evt.filter(e => e.m && arcoEvt(e) === n && marca(e.m) <= a && !decidido(P, e)); };
export const proximos = (D: Director, P: Partida, cuantos = 3): { e: Dato; en: number }[] => { const a = ahoraMin(P.reloj), n = arcoDe(P.reloj); return D.evt.filter(e => e.m && arcoEvt(e) === n && marca(e.m) > a && !decidido(P, e)).map(e => ({ e, en: marca(e.m!) - a })).sort((x, y) => x.en - y.en).slice(0, cuantos); };
export type Ventana = 'jugada' | 'ya' | 'luego' | 'cambiada' | 'caducada' | 'espera';
export const ventana = (e: Escena, P: Partida): Ventana => { if (P.hechas[e.id]) return 'jugada'; const a = ahoraMin(P.reloj); if (e.arco !== arcoDe(P.reloj)) return e.tras && !P.hechas[e.tras] ? 'espera' : 'ya'; if (e.m1 && a >= marca(e.m1)) return e.cam ? 'cambiada' : 'caducada'; if (e.tras && !P.hechas[e.tras]) return 'espera'; return e.m0 && a < marca(e.m0) ? 'luego' : 'ya'; };
export const siguientes = (D: Director, P: Partida, arco: number): { ya: Escena[]; luego: Escena[]; fuera: Escena[] } => { const l = D.esc.filter(e => e.arco === arco && e.id !== P.escena); const de = (...v: Ventana[]): Escena[] => l.filter(e => v.includes(ventana(e, P))); const orden = (e: Escena): number => /^Imprescindible|Clímax/.test(e.tipo) ? 0 : /Función/.test(e.tipo) ? 1 : 2; return { ya: de('ya', 'cambiada').sort((a, b) => orden(a) - orden(b)), luego: de('luego', 'espera'), fuera: de('caducada') }; };
export const momento = (s: string): string => { const { fecha, min } = aReloj(marca(s)); return `${fechaLarga(fecha)}, ${hora(min)}`; };
