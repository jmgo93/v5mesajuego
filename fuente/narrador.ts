import type { Voz } from './tipos';
import { atenuar } from './audio';
import { bt, h, ic, poner, type Hijo } from './util';
// Locución grabada, cifrada archivo a archivo cuando contiene secretos. Si no se puede cargar, lee la voz del dispositivo.
const a = new Audio(); const urls = new Map<string, string>(); let turno = 0, bucle = 0, propia = false, activo = ''; const oyentes = new Set<() => void>();
const SIL = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
export const ajustes = { r: 1, dispositivo: false }; try { Object.assign(ajustes, JSON.parse(localStorage.getItem('voz') ?? '{}')); } catch { /* sin almacenamiento */ }
const guarda = (): void => { try { localStorage.setItem('voz', JSON.stringify(ajustes)); } catch { /* */ } };
const avisa = (): void => oyentes.forEach(f => f());
export const sonando = (): string => activo;
export const despertarVoz = (): void => { if (a.paused) { a.src = SIL; void a.play().catch(() => undefined); } };
export const limpia = (t: string): string => t.replace(/\*\*/g, '');
export const frases = (t: string): string[][] => t.split('\n').map(p => p.split(/(?<=[.!?:])\s+(?=[«¿¡A-ZÁÉÍÓÚÑ*])|(?<=[.!?]»)\s+/).filter(x => x.trim()));
const cargar = async (v: Voz): Promise<string> => { const y = urls.get(v.f); if (y) return y; const r = await fetch('voz/' + v.f); if (!r.ok) throw new Error('voz'); let b = await r.arrayBuffer(); if (v.k) { const k = await crypto.subtle.importKey('raw', Uint8Array.from(atob(v.k), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']); b = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)); } const u = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); urls.set(v.f, u); return u; };
export const callar = (): void => { turno++; clearInterval(bucle); a.pause(); if (propia) speechSynthesis.cancel(); propia = false; activo = ''; atenuar(false); avisa(); };
const conDispositivo = (txt: string, al: (i: number) => void, mio: number): Promise<boolean> => new Promise(ok => { if (!('speechSynthesis' in window)) return ok(false); propia = true; const fs = frases(txt).flat(); const vs = speechSynthesis.getVoices(); const v = vs.find(x => x.lang === 'es-ES' && x.localService) ?? vs.find(x => x.lang.startsWith('es-ES')) ?? vs.find(x => x.lang.startsWith('es')); const di = (i: number): void => { if (mio !== turno) return ok(true); if (i >= fs.length) return ok(true); const u = new SpeechSynthesisUtterance(limpia(fs[i]!)); u.lang = 'es-ES'; if (v) u.voice = v; u.rate = ajustes.r; u.onstart = () => al(i); u.onend = () => di(i + 1); u.onerror = () => ok(i > 0); speechSynthesis.speak(u); }; di(0); });
export type Fin = 'fin' | 'parado' | 'bloqueado' | 'sin-voz';
export const leerVoz = async (id: string, txt: string, v: Voz | undefined, al: (i: number) => void, r = ajustes.r): Promise<Fin> => {
  callar(); const mio = turno; activo = id; avisa(); despertarVoz(); atenuar(true); let f: Fin = 'fin';
  try {
    if (!v || ajustes.dispositivo) throw new Error('dispositivo'); const u = await cargar(v); if (mio !== turno) return 'parado'; a.src = u; a.playbackRate = r; await a.play(); a.playbackRate = r; let ult = -1; clearInterval(bucle); bucle = window.setInterval(() => { const i = v.tm.findLastIndex(x => x <= a.currentTime + .05); if (i !== ult && i >= 0) { ult = i; al(i); } }, 90);
    await new Promise<void>(ok => { const s = (): void => { a.removeEventListener('ended', s); oyentes.delete(p); ok(); }; const p = (): void => { if (mio !== turno) s(); }; a.addEventListener('ended', s); oyentes.add(p); });
  } catch (e) { if (mio !== turno) return 'parado'; if (e instanceof DOMException && e.name === 'NotAllowedError') f = 'bloqueado'; else f = await conDispositivo(txt, al, mio) ? 'fin' : 'sin-voz'; }
  if (mio !== turno) return 'parado'; callar(); return f;
};
// Texto con la frase en curso resaltada
export const textoVoz = (txt: string): { el: HTMLElement; marca(i: number): void } => { let n = 0; const ss: HTMLElement[] = []; const el = h('div.leido', null, frases(txt).map(p => h('p', null, p.map(f => { const x: Hijo[] = f.split(/\*\*(.+?)\*\*/).map((y, i) => i % 2 ? h('b', null, y) : y); const s = h('span.fr', { 'data-i': n++ }, x); ss.push(s); return [s, ' ']; })))); return { el, marca: i => ss.forEach((s, k) => { s.classList.toggle('dice', k === i); s.classList.toggle('dicho', k < i); }) }; };
export const botonVoz = (id: string, txt: string, v: Voz | undefined, marca: (i: number) => void, t = 'Escuchar', cls = 'rojo'): HTMLElement => { const c = h('span'); const pi = (): void => { if (!c.isConnected && c.childNodes.length) { oyentes.delete(pi); return; } const s = activo === id; poner(c, bt(s ? 'pausa' : 'altavoz', s ? 'Parar' : t, () => { if (activo === id) { callar(); marca(-1); } else void leerVoz(id, txt, v, marca).then(() => marca(-1)); }, cls)); }; pi(); oyentes.add(pi); return c; };
export const opcionesVoz = (): HTMLElement => h('details.caja', null, h('summary', null, 'Ajustes de la voz'), h('div.fila', null, h('label.campo', null, h('span', null, 'Velocidad'), h('select', { onchange: (e: Event) => { ajustes.r = Number((e.target as HTMLSelectElement).value); guarda(); } }, ([[.85, 'Pausada'], [1, 'Normal'], [1.15, 'Ágil'], [1.35, 'Rápida']] as const).map(([v, t]) => h('option', { value: v, selected: ajustes.r === v }, t)))), h('label.ck', null, h('input', { type: 'checkbox', checked: ajustes.dispositivo, onchange: () => { ajustes.dispositivo = !ajustes.dispositivo; guarda(); } }), 'Usar la voz de este dispositivo')), h('p.nota', null, 'La voz grabada suena igual en todos los aparatos. La del dispositivo depende de las voces en español que tengas instaladas.'));
export const guardarVoces = async (fs: string[], al: (n: number) => void): Promise<number> => { let n = 0; for (const f of fs) { try { const r = await fetch('voz/' + f); if (r.ok) { await r.arrayBuffer(); n++; } } catch { /* sin red */ } al(n); } return n; };
export const icoVoz = (): HTMLElement => ic('altavoz', 20);
