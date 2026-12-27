import * as T from 'three';
import * as C from 'cannon-es';
import type { Tirada } from './tipos';
// ---------- reglas V5
export interface Lectura { ex: number; tipo: 'critico' | 'conflictivo' | 'exito' | 'fallo' | 'total' | 'bestial' | 'cuenta'; margen: number; txt: string; det: string }
export const d10 = (): number => { const u = new Uint32Array(1); do crypto.getRandomValues(u); while (u[0]! >= 4294967290); return u[0]! % 10 + 1; };
export const tirar = (n: number): number[] => Array.from({ length: n }, d10);
export const exitos = (n: number[], a: number[]): number => { const t = [...n, ...a]; const d = t.filter(x => x === 10).length; return t.filter(x => x >= 6).length + Math.floor(d / 2) * 2; };
export const leerTirada = (t: Tirada): Lectura => {
  const ex = exitos(t.n, t.a), dieces = [...t.n, ...t.a].filter(x => x === 10).length; const obj = t.op ? t.op.ex : t.dif; const m = ex - obj; const crit = dieces >= 2;
  const e = `${ex} ${ex === 1 ? 'éxito' : 'éxitos'}`, det = t.op ? `${e} contra ${t.op.ex} de ${t.op.q}` : t.dif ? `${e}, dificultad ${t.dif}` : e;
  if (!t.dif && !t.op) return { ex, margen: 0, tipo: 'cuenta', txt: e, det: crit ? 'Hay al menos un par de dieces' : t.a.includes(1) ? 'Hay un 1 en un dado de Ansia: si falla, es bestial' : 'Sin dificultad fijada' };
  if (m >= 0 && (obj > 0 || ex > 0)) { if (crit && t.a.includes(10)) return { ex, margen: m, tipo: 'conflictivo', txt: 'Crítico conflictivo', det }; if (crit) return { ex, margen: m, tipo: 'critico', txt: 'Victoria crítica', det }; return { ex, margen: m, tipo: 'exito', txt: 'Victoria', det: `${det}. Margen ${m}` }; }
  if (t.a.includes(1)) return { ex, margen: m, tipo: 'bestial', txt: 'Fallo bestial', det }; if (!ex) return { ex, margen: m, tipo: 'total', txt: 'Fallo total', det };
  return { ex, margen: m, tipo: 'fallo', txt: 'Fallo', det: `${det}. Puede vencer por un precio` };
};
// ---------- cuerpo: trapezoedro pentagonal
const H = (1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5)), R = 1, AP = 1.0;
const V: [number, number, number][] = [[0, AP, 0], [0, -AP, 0], ...Array.from({ length: 10 }, (_, i): [number, number, number] => { const a = i * Math.PI / 5; return [Math.cos(a) * R, (i % 2 ? 1 : -1) * H * AP, Math.sin(a) * R]; })];
const CARAS: number[][] = Array.from({ length: 10 }, (_, i) => { const a = 2 + (i + 9) % 10, b = 2 + i, c = 2 + (i + 1) % 10; return i % 2 ? [1, a, b, c] : [0, c, b, a]; });
const v3 = (i: number): T.Vector3 => new T.Vector3(...V[i]!);
const NORM = CARAS.map(f => { const [a, b, c] = f.map(v3) as [T.Vector3, T.Vector3, T.Vector3, T.Vector3]; return b.clone().sub(a).cross(c.clone().sub(a)).normalize(); });
CARAS.forEach((f, i) => { if (NORM[i]!.dot(v3(f[2]!)) < 0) { f.splice(1, 3, f[3]!, f[2]!, f[1]!); NORM[i]!.negate(); } });
const geometria = (etq: number[]): T.BufferGeometry => {
  const p: number[] = [], uv: number[] = [], n: number[] = [];
  CARAS.forEach((f, i) => {
    const q = f.map(v3), N = NORM[i]!, eje = q[2]!.clone().sub(q[0]!), L = eje.length(), s = q[1]!.clone().sub(q[0]!).dot(eje) / L, cen = q[0]!.clone().addScaledVector(eje, (L + s) / 3 / L); const up = eje.clone().normalize(), de = up.clone().cross(N).normalize(); const e = etq[i]! - 1, cx = (e % 5 + .5) / 5, cy = 1 - (Math.floor(e / 5) + .5) / 2;
    const m = (x: T.Vector3): [number, number] => { const d = x.clone().sub(cen); return [cx + d.dot(de) * .066, cy + d.dot(up) * .165]; };
    for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...q[k]!.toArray()); uv.push(...m(q[k]!)); n.push(...N.toArray()); }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g;
};
const textura = (ansia: boolean): T.CanvasTexture => {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 512; const x = c.getContext('2d')!; const [f, f2, t, o] = ansia ? ['#8f1232', '#5e0a20', '#ffe3dc', '#ffc46b'] : ['#f1e7d3', '#d9c7a5', '#2a1420', '#8f1232'];
  for (let i = 0; i < 10; i++) {
    const X = (i % 5) * 256, Y = Math.floor(i / 5) * 256; const g = x.createRadialGradient(X + 128, Y + 118, 20, X + 128, Y + 128, 190); g.addColorStop(0, f); g.addColorStop(1, f2); x.fillStyle = g; x.fillRect(X, Y, 256, 256);
    const v = i + 1, crit = v === 10, mal = ansia && v === 1; x.fillStyle = crit ? o : mal ? '#17131c' : t; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${v === 10 ? 62 : 80}px 'Grenze Gotisch',serif`; x.fillText(String(v), X + 128, Y + 134);
    if (crit || mal) { x.strokeStyle = x.fillStyle; x.lineWidth = 4; x.beginPath(); x.arc(X + 128, Y + 127, 41, 0, 7); x.stroke(); }
    if (v === 6 || v === 9) { x.fillRect(X + 110, Y + 164, 36, 5); }
  }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; return tx;
};
const BORDE = new T.BufferGeometry().setFromPoints(CARAS.flatMap(f => [0, 1, 2, 3].flatMap(k => [v3(f[k]!).multiplyScalar(1.002), v3(f[(k + 1) % 4]!).multiplyScalar(1.002)])));
interface Paso { p: number[]; q: number[] }
// La física decide dónde y cómo cae cada dado. El valor sale antes de un generador criptográfico y se rotula en la cara que queda arriba.
const simular = (n: number, ax: number, az: number): { pasos: Paso[]; cara: number[] } => {
  let mejor: { pasos: Paso[]; cara: number[]; e: number } | null = null;
  for (let int = 0; int < 3; int++) {
    const w = new C.World({ gravity: new C.Vec3(0, -42, 0), allowSleep: true }); w.defaultContactMaterial.friction = .28; w.defaultContactMaterial.restitution = .38; (w.solver as C.GSSolver).iterations = 12;
    const muro = (x: number, y: number, z: number, rx: number, ry: number): void => { const b = new C.Body({ type: C.Body.STATIC, shape: new C.Plane() }); b.position.set(x, y, z); b.quaternion.setFromEuler(rx, ry, 0); w.addBody(b); };
    muro(0, 0, 0, -Math.PI / 2, 0); muro(0, 0, -az, 0, 0); muro(0, 0, az, 0, Math.PI); muro(-ax, 0, 0, 0, Math.PI / 2); muro(ax, 0, 0, 0, -Math.PI / 2);
    const r = Math.random; const bs = Array.from({ length: n }, (_, i) => {
      const conv = new C.ConvexPolyhedron({ vertices: V.map(v => new C.Vec3(...v)), faces: CARAS }); const b = new C.Body({ mass: 1, allowSleep: true, sleepSpeedLimit: .35, sleepTimeLimit: .25, angularDamping: .12, linearDamping: .08 });
      conv.collisionFilterGroup = 2; conv.collisionFilterMask = 1; b.addShape(conv); const esf = new C.Sphere(.93); esf.collisionFilterGroup = 4; esf.collisionFilterMask = 4; b.addShape(esf); b.collisionFilterGroup = 7; b.collisionFilterMask = 7;
      const fila = Math.max(1, Math.min(4, Math.floor(az))); b.position.set(-ax + 1.3 + Math.floor(i / fila) * 2.1, 2.5 + (i % 3) * 1.6 + r(), (i % fila - (fila - 1) / 2) * 2.1); b.quaternion.setFromEuler(r() * 6, r() * 6, r() * 6); b.velocity.set(13 + r() * 9, -2 - r() * 5, (r() - .5) * 13); b.angularVelocity.set((r() - .5) * 28, (r() - .5) * 28, -10 - r() * 18); w.addBody(b); return b;
    });
    const pasos: Paso[] = []; const y = new C.Vec3(0, 1, 0);
    for (let i = 0; i < 420; i++) { w.step(1 / 120); w.step(1 / 120); const p: number[] = [], q: number[] = []; for (const b of bs) { p.push(b.position.x, b.position.y, b.position.z); q.push(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); } pasos.push({ p, q }); if (i > 50 && bs.every(b => b.sleepState === C.Body.SLEEPING)) break; }
    let e = 0; const cara = bs.map(b => { const l = b.quaternion.inverse().vmult(y); let k = 0, m = -2; NORM.forEach((N, j) => { const d = N.x * l.x + N.y * l.y + N.z * l.z; if (d > m) { m = d; k = j; } }); e += m < .985 ? 1 : 0; return k; });
    if (!mejor || e < mejor.e) mejor = { pasos, cara, e }; if (!e) break;
  }
  return mejor!;
};
const ORDEN = [1, 6, 3, 8, 5, 10, 7, 2, 9, 4];
const rotular = (cara: number, valor: number): number[] => { const s = ORDEN.indexOf(valor) - cara; return Array.from({ length: 10 }, (_, i) => ORDEN[((i + s) % 10 + 10) % 10]!); };
interface Escena3D { r: T.WebGLRenderer; s: T.Scene; c: T.PerspectiveCamera; g: T.Group; mats: T.Material[]; el: HTMLCanvasElement }
let E: Escena3D | null = null, turno = 0;
const montar = (): Escena3D => {
  const el = document.createElement('canvas'); el.className = 'dados3d'; document.body.append(el);
  const r = new T.WebGLRenderer({ canvas: el, alpha: true, antialias: true }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const s = new T.Scene(), c = new T.PerspectiveCamera(20, 1, .1, 200); s.add(new T.HemisphereLight(0xffeedd, 0x30101c, 1.25)); const k = new T.DirectionalLight(0xfff0dc, 2.6); k.position.set(-11, 15, 8); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); s.add(k); const p = new T.PointLight(0xff5577, 60); p.position.set(9, 6, -8); s.add(p);
  const suelo = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: .5 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; s.add(suelo); const g = new T.Group(); s.add(g);
  const mats = [false, true].map(a => new T.MeshStandardMaterial({ map: textura(a), roughness: a ? .28 : .42, metalness: .06 })) as T.Material[]; mats.push(new T.LineBasicMaterial({ color: 0x9c865f }), new T.LineBasicMaterial({ color: 0xff8fa6, transparent: true, opacity: .7 })); return { r, s, c, g, mats, el };
};
export const rodar = async (t: Tirada): Promise<void> => {
  const total = t.n.length + t.a.length; if (!total || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const mio = ++turno;
  try { await document.fonts.load("600 40px 'Grenze Gotisch'"); E ??= montar(); } catch { return; }
  const { r, s, c, g, mats, el } = E; const W = innerWidth, Hh = innerHeight, asp = W / Hh; r.setSize(W, Hh, false); c.aspect = asp; const vis = total > 12 ? 16 : total > 7 ? 13 : total > 3 ? 11 : 9; const alto = asp >= 1 ? vis : vis * Math.min(1.5, .78 / asp + .35); const dist = alto / 2 / Math.tan(10 * Math.PI / 180); const baja = alto * .1; c.position.set(0, dist * .985, dist * .17 + baja); c.lookAt(0, 0, baja); c.updateProjectionMatrix();
  const az = alto / 2 * .8, ax = Math.max(3, alto * asp / 2 * .86); const { pasos, cara } = simular(total, Math.min(ax, 12), Math.min(az, 8)); if (mio !== turno) return;
  g.children.forEach(m => (m as T.Mesh).geometry.dispose()); g.clear(); const vals = [...t.n, ...t.a]; const ms = vals.map((v, i) => { const m = new T.Mesh(geometria(rotular(cara[i]!, v)), mats[i < t.n.length ? 0 : 1]!); m.castShadow = true; m.receiveShadow = true; m.add(new T.LineSegments(BORDE, mats[i < t.n.length ? 2 : 3]!)); g.add(m); return m; });
  el.classList.add('ver'); const t0 = performance.now(); let ant = -1;
  await new Promise<void>(ok => { const f = (): void => { if (mio !== turno) return ok(); const i = Math.min(pasos.length - 1, Math.floor((performance.now() - t0) / 1000 * 60)); if (i !== ant) { ant = i; const { p, q } = pasos[i]!; ms.forEach((m, k) => { m.position.set(p[k * 3]!, p[k * 3 + 1]!, p[k * 3 + 2]!); m.quaternion.set(q[k * 4]!, q[k * 4 + 1]!, q[k * 4 + 2]!, q[k * 4 + 3]!); }); r.render(s, c); } if (i < pasos.length - 1) requestAnimationFrame(f); else ok(); }; f(); });
  if (mio === turno) setTimeout(() => { if (mio === turno) el.classList.remove('ver'); }, 2600);
};
