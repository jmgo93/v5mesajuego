import { deDia } from './plazos';
import type { Ficha, Mesa } from './tipos';
import { crearMapa, crearVisor, hoja } from './visor';
import { botonVoz, textoVoz } from './narrador';
import { cartelVoto } from './juntos';
import { h, hora, ic, poner } from './util';
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const fechaLarga = (f: string): string => { const d = new Date(f + 'T12:00'); return isNaN(+d) ? f : `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
export const alAlba = (min: number, alba: number): number => ((alba - min) % 1440 + 1440) % 1440;
export const carteles = (r: Mesa['reloj']): HTMLElement => { const q = alAlba(r.min, r.alba); return h('div', { class: 'relojito' + (q <= 120 ? ' alba' : '') }, h('b', null, hora(r.min)), h('span', null, fechaLarga(r.fecha)), !deDia(r) ? h('span', null, ic('sol', 16), `Amanece en ${Math.floor(q / 60)} h ${q % 60} min`) : h('span', null, ic('sol', 16), 'Es de día')); };
export interface Escenario { poner(m: Mesa): void; marca(i: number): void }
// Lo que ve la mesa. En la pantalla grande sigue la vista del director; en el móvil cada jugador puede ampliar.
export const crearEscenario = (el: HTMLElement, op: { interactivo: boolean; mueve(f: Ficha): boolean; alMover(id: string, x: number, y: number, fin: boolean): void }): Escenario => {
  let sig = '', mapa: ReturnType<typeof crearMapa> | null = null, vista = '', leido: ReturnType<typeof textoVoz> | null = null; const cuerpo = h('div.escena'), rel = h('div.esq'), vot = h('div.votocapa'); el.append(cuerpo, rel, vot); let sv = '';
  return { marca: i => leido?.marca(i), poner: m => {
    const jv = JSON.stringify(m.voto); if (jv !== sv && !op.interactivo) { sv = jv; const c = cartelVoto(m.voto); vot.classList.toggle('si', !!c); poner(vot, c); }
    poner(rel, m.reloj.ver && m.esc.k !== 'negro' ? carteles(m.reloj) : null); const e = m.esc; const ay = e.k === 'ayuda' ? m.ayudas.find(a => a.id === e.id) : null; const s = JSON.stringify(e) + (ay ? ay.html.length : '') + (e.k === 'mapa' ? String(!!m.mapa) : '');
    if (s !== sig) {
      sig = s; mapa = null; vista = ''; leido = e.k === 'texto' ? textoVoz(e.txt) : null; cuerpo.className = 'escena e-' + e.k; const pon = (...x: Node[]): void => cuerpo.replaceChildren(...x);
      if (e.k === 'negro') pon(); else if (e.k === 'portada') pon(h('div.portada', null, h('div.gran', { html: GRANADA }), h('h1', null, 'La granada incompleta'), h('p', null, 'Granada, 2027')));
      else if (e.k === 'texto') pon(...(e.foto ? [h('img.fondo2', { src: e.foto, alt: '' })] : []), h('div.lect', null, e.foto ? h('img.arcog', { src: e.foto, alt: '' }) : '', h('div', null, h('h2', null, e.t), leido!.el, op.interactivo && e.voz ? botonVoz(e.id ?? e.t, e.txt, e.voz, i => leido?.marca(i), 'Escuchar en mi móvil', 'claro') : '')));
      else if (e.k === 'retrato') pon(h('div.retg', null, h('img', { src: e.img, alt: '' }), h('div', null, h('h2', null, e.n), h('p', null, e.rol))));
      else if (e.k === 'imagen') { const im = h('img', { src: e.src, alt: e.t }); const v = crearVisor(1600, 900, op.interactivo); im.onload = () => v.tam(im.naturalWidth, im.naturalHeight); v.capa.append(im); im.className = 'fondo'; pon(v.el, h('div.pieimg', null, e.t)); }
      else if (e.k === 'ayuda') { if (ay) { const v = crearVisor(794, 1122, op.interactivo); v.capa.append(hoja(ay.html)); pon(v.el); } else pon(h('p.vacio', null, 'Preparando el documento')); }
      else if (e.k === 'mapa') { if (m.mapa) { mapa = crearMapa({ mueve: op.mueve, alMover: op.alMover }, op.interactivo); pon(mapa.el); } else pon(h('p.vacio', null, 'Sin mapa')); }
    }
    if (e.k === 'mapa' && mapa && m.mapa) { mapa.poner(m.mapa); const vs = JSON.stringify(m.vista) + m.mapa.id; if (vs !== vista && (!op.interactivo || m.vista)) { vista = vs; mapa.ir(m.vista, true); } }
  } };
};
export const GRANADA = `<svg viewBox="0 0 120 130" aria-hidden="true"><defs><radialGradient id="gg" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#d8355a"/><stop offset=".6" stop-color="#8f1232"/><stop offset="1" stop-color="#4a0617"/></radialGradient></defs><path d="M60 26 C26 24 12 48 14 74 C16 102 38 120 60 121 C82 120 104 102 106 74 C108 48 94 24 60 26Z" fill="url(#gg)"/><path d="M44 28 L36 4 L51 15 L60 1 L69 15 L84 4 L76 28 Q60 20 44 28Z" fill="#b51f43"/><path d="M60 42 C38 42 29 56 30 74 C32 94 46 106 60 107 C76 105 90 92 91 74 C91 55 80 42 60 42Z" fill="#2b020c"/>${[[46, 56], [60, 54], [74, 56], [40, 69], [54, 68], [68, 68], [81, 69], [46, 81], [74, 81], [54, 93], [67, 93]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.1" fill="#d8355a"/><circle cx="${x! - 2}" cy="${y! - 2}" r="1.7" fill="#ffc3cf"/>`).join('')}<circle cx="60" cy="81" r="5.6" fill="#0c0409"/></svg>`;
