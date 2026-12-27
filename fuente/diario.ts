import type { Apunte, Director, Partida, Sesion, Tirada } from './tipos';
import { leerTirada } from './dados';
import { fechaLarga } from './escenario';
import { absoluto, aReloj, NO } from './plazos';
import { hora, uid } from './util';
interface Hecho { k: Apunte['k']; t: string; p?: string }
const MAX = 3000;
/** Lo que la partida da por ocurrido. Comparar dos fotos dice qué apuntar y qué borrar. */
const hechos = (P: Partida, D: Director): Map<string, Hecho> => {
  const m = new Map<string, Hecho>();
  for (const i of Object.keys(P.hechas)) { const e = D.esc.find(x => x.id === i); if (e) { const l = D.loc.find(x => x.id === e.loc); m.set(i, { k: 'escena', t: e.t, p: l ? l.n : undefined }); } }
  for (const [i, v] of Object.entries(P.marcas)) { if (!v) continue; const no = i.startsWith(NO), id = no ? i.slice(NO.length) : i; const p = D.pis.find(x => x.id === id), e = D.evt.find(x => x.id === id); if (p) m.set(i, { k: 'pista', t: p.t, p: p.t }); else if (e) m.set(i, { k: 'plazo', t: `${no ? 'Evitado' : 'Ocurre'}: ${e.d ?? e.t}` }); }
  for (const i of P.ayudas) { const a = D.ayu.find(x => x.id === i); if (a) m.set(i, { k: 'papel', t: a.t, p: a.t }); }
  const c = D.ciu.find(x => x[0] === P.ciudad), q = D.pac.find(x => x[0] === P.pacto); if (c) m.set('ciudad' + c[0], { k: 'final', t: `La ciudad queda así: ${c[1]}` }); if (q) m.set('pacto' + q[0], { k: 'final', t: `El pacto queda así: ${q[1]}` });
  return m;
};
interface Cuerpo { agr: number; ansia: number; mac: number }
const cuerpos = (P: Partida): Map<string, Cuerpo> => new Map(P.pjs.map(p => [p.id, { agr: p.agr ?? 0, ansia: p.ansia ?? 0, mac: p.mac ?? 0 }]));
export const sesionAbierta = (P: Partida): Sesion | undefined => P.sesiones.find(s => !s.fin);
export const apunta = (P: Partida, k: Apunte['k'], t: string, p?: string, ref?: string): Apunte => { const a: Apunte = { id: uid(), ts: Date.now(), f: P.reloj.fecha, m: P.reloj.min, ses: sesionAbierta(P)?.n ?? 0, k, t, p, ref, ver: p !== undefined }; P.diario = [...P.diario, a].slice(-MAX); return a; };
export interface Cronista { mira(P: Partida, deshace: boolean): void; olvida(P: Partida): void; tirada(P: Partida, t: Tirada): void }
export const crearCronista = (P0: Partida, D: Director): Cronista => {
  let h = hechos(P0, D), c = cuerpos(P0); const quita = (P: Partida, ref: string): void => { const i = P.diario.findLastIndex(a => a.ref === ref); if (i >= 0) P.diario = P.diario.filter((_, j) => j !== i); };
  return {
    mira: (P, deshace) => {
      const h2 = hechos(P, D), c2 = cuerpos(P); for (const r of h.keys()) if (!h2.has(r)) quita(P, r); for (const [r, x] of h2) if (!h.has(r)) apunta(P, x.k, x.t, x.p, r);
      for (const p of P.pjs) { const a = c.get(p.id), b = c2.get(p.id)!; if (!a) continue; const n = p.n.split(' ')[0]!; const va = (campo: keyof Cuerpo, sube: boolean, t: string): void => { const ref = `${campo}:${p.id}`; if (sube && !deshace) apunta(P, 'cuerpo', t, t, ref); else if (deshace && b[campo] < a[campo]) quita(P, ref); }; va('agr', b.agr > a.agr, `${n} sufre daño agravado`); va('ansia', b.ansia === 5 && a.ansia < 5, `${n} llega a Ansia 5`); va('mac', b.mac > a.mac, `${n} suma Máculas`); }
      h = h2; c = c2;
    },
    olvida: P => { h = hechos(P, D); c = cuerpos(P); },
    tirada: (P, t) => { const l = leerTirada(t); if (t.secreta || !['critico', 'conflictivo', 'bestial'].includes(l.tipo)) return; const s = `${t.q}: ${l.txt.toLowerCase()}${t.que ? ` en ${t.que}` : ''}`; apunta(P, 'dado', s, s); }
  };
};
/** Una noche va de mediodía a mediodía: las 03:00 del viernes son la noche del jueves. */
export const nocheDe = (a: Apunte): string => aReloj(absoluto(a.f, a.m) - 720).fecha;
const lista = (l: string[]): string => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`;
const punto = (s: string): string => /[.!?»]$/.test(s) ? s : s + '.';
const mayus = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const resumen = (as: Apunte[]): string => { const v = as.filter(a => a.ver), ns = [...new Set(v.map(nocheDe))]; return ns.map(n => { const de = (k: Apunte['k']): string[] => [...new Set(v.filter(a => a.k === k && nocheDe(a) === n).map(a => a.p ?? a.t))]; const o = [`Noche del ${fechaLarga(n)}.`]; const l = de('escena'), p = de('pista'), y = de('papel'); if (l.length) o.push(`Pasasteis por ${lista(l)}.`); if (p.length) o.push('Esto es lo que averiguasteis.', ...p.map(x => punto(mayus(x)))); if (y.length) o.push(`Tenéis en vuestro poder: ${lista(y.map(x => x.replace(/^(El|La|Los|Las|Un|Una) /, z => z.toLowerCase())))}.`); o.push(...[...de('cuerpo'), ...de('dado'), ...de('final'), ...de('plazo'), ...de('nota')].map(x => punto(mayus(x)))); return o.join(' '); }).join('\n'); };
export const NOMK: Record<Apunte['k'], [string, string]> = { escena: ['escena', 'Escena'], pista: ['lupa', 'Pista'], plazo: ['crono', 'Plazo'], papel: ['ayudas', 'Papel'], final: ['corona', 'Desenlace'], cuerpo: ['salud', 'Personaje'], dado: ['dados', 'Tirada'], nota: ['pluma', 'Nota'] };
export const enMarkdown = (P: Partida): string => { const g = (s: number, t: string): string => { const l = P.diario.filter(a => a.ses === s); if (!l.length) return ''; const r = P.sesiones.find(x => x.n === s)?.txt; return `## ${t}\n\n${r ? r + '\n\n' : ''}${l.map(a => `- ${a.f} ${hora(a.m)} · ${NOMK[a.k][1]}${a.ver ? '' : ' (solo director)'}: ${a.t}`).join('\n')}\n`; }; return ['# Diario de La granada incompleta\n', g(0, 'Fuera de sesión'), ...P.sesiones.map(s => g(s.n, `Sesión ${s.n}`))].filter(Boolean).join('\n'); };
/** Páginas que caben en pantalla y se leen seguidas. */
export const paginas = (t: string, max = 70): string[] => { const o: string[] = []; for (const p of t.split('\n').filter(x => x.trim())) { let a = ''; for (const f of p.split(/(?<=[.!?])\s+/)) { if (a && (a + ' ' + f).split(/\s+/).length > max) { o.push(a); a = f; } else a = a ? a + ' ' + f : f; } if (a) o.push(a); } return o; };
