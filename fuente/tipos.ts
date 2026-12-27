export type Nivel = Record<string, number>;
export interface PJ { id: string; n: string; clan: string; sub: string; gancho: string; at: Nivel; hab: Nivel; esp: string; sal: number; fv: number; hum: number; pot: number; disc: string[]; dep: string; caza: string; proh: string; ven: string; dfe: string; conv: string[]; amb: string; des: string; img: string; ret: string; ansia?: number; sup?: number; agr?: number; fvs?: number; fva?: number; mac?: number; px?: number; notas?: string; activo?: boolean }
export interface Credito { a: string; t: string; f: string; n: string; u: string }
export interface Publico { pjs: PJ[]; creditos: Credito[]; codice: Lema[] }
export interface Capitulo { n: number; t: string; ic: string; sub: string; html: string }
export interface Voz { f: string; k?: string; tm: number[]; d: number }
export interface Lema { id: string; s: string; ti: string; ic: string; img?: string; txt: string; voz?: Voz; ev?: [string, 'n' | 'j'] }
export interface Lectura { id: string; en: 'aqui' | 'pantalla'; r: number }
export interface Escena { nar: string; voz?: Voz; id: string; arco: number; t: string; tipo: string; loc: string | null; ap: string; pnj: string[]; ayu: string[]; vars: Record<string, string>; ent: string; cad: string; m0?: string; m1?: string; cam?: boolean; tras?: string; pis: string[]; amb: Record<string, number> }
export interface Frase { q: string; t: string; voz: Voz }
export interface Manual { n: string; a: string; f: string; k: string; mb: number }
export interface Pnj { fra: Frase[]; id: string; n: string; rol: string; sal: number; fv: number; at: Nivel; res: [string, number][] }
export interface Lugar { id: string; n: string; zona: string; ap: string; foto: string | null }
export interface Plano { id: string; loc: string; t: string; dir: string; jug: string; ley: string[]; w: number; h: number; tapa?: [number, number] | null }
export interface Pin { id: string; n: string; mapa: string; x: number; y: number }
export interface Ayuda { id: string; ref: string; t: string; cu: string; html: string }
export interface Dato { id: string; t: string; d?: string; m?: string; sen?: string; req?: string; evi?: string }
export interface Apunte { id: string; ts: number; f: string; m: number; ses: number; k: 'escena' | 'pista' | 'plazo' | 'papel' | 'final' | 'cuerpo' | 'dado' | 'nota'; t: string; p?: string; ref?: string; ver: boolean }
export interface Sesion { n: number; ini: number; fin?: number; txt: string; pub: boolean }
export interface Cronica { n: number; txt: string }
export interface Director { v: number; caps: Capitulo[]; esc: Escena[]; pnj: Pnj[]; loc: Lugar[]; planos: Plano[]; pines: Pin[]; ayu: Ayuda[]; pis: Dato[]; evt: Dato[]; vot: { q: string; v: number | string; p: string; x: string }[]; ia: string; ciu: [string, string][]; pac: [string, string][]; sec: [string, string][]; cod: Lema[]; copia: string; man: Manual[]; imp: [string, string[]][] }
export interface Ficha { id: string; ref: string; n: string; img: string; mapa: string; x: number; y: number; oculta: boolean; dueno?: string }
export interface Vista { x: number; y: number; k: number }
export interface MapaPub { id: string; t: string; src: string; w: number; h: number; fichas: Ficha[]; pines: Pin[]; credito: string }
export type Escenario =
  | { k: 'portada' } | { k: 'negro' } | { k: 'mapa' }
  | { k: 'texto'; t: string; txt: string; foto?: string | null; voz?: Voz; id?: string }
  | { k: 'retrato'; n: string; rol: string; img: string }
  | { k: 'imagen'; src: string; t: string }
  | { k: 'ayuda'; id: string };
export interface AyudaPub { id: string; t: string; html: string }
export interface Tirada { id: string; q: string; que: string; n: number[]; a: number[]; dif: number; op?: { q: string; ex: number }; ts: number; secreta?: boolean; rep?: boolean }
export interface Reloj { fecha: string; min: number; ver: boolean; alba: number }
export interface Niebla { c: number; f: number; b: string }
export interface Mensaje { id: string; ts: number; pj: string; dir: boolean; t: string; ay?: string; leido: boolean }
export interface Votacion { id: string; q: string; ops: string[]; votos: Record<string, number>; oculta: boolean; secreta: boolean; pant: boolean; cerrada: boolean }
export interface VotoPub { id: string; q: string; ops: string[]; mio: number | null; van: number; de: number; cerrada: boolean; res: number[] | null; quien: string[][] | null }
export interface Mesa { esc: Escenario; mapa: MapaPub | null; vista: Vista | null; pjs: PJ[]; reloj: Reloj; ayudas: AyudaPub[]; tiradas: Tirada[]; mover: boolean; ambiente: Record<string, number>; lectura: Lectura | null; codice: Lema[]; cronica: Cronica[]; privados: Mensaje[]; voto: VotoPub | null }
export type DeCliente = { t: 'hola'; rol: 'pantalla' | 'jugador' | 'reserva'; id: string; nombre: string; pj?: string; cop?: Version | null } | { t: 'copia' | 'relevo'; b: ArrayBuffer } | { t: 'pj'; id: string; d: Partial<PJ> } | { t: 'tirada'; d: Tirada } | { t: 'mover'; ficha: string; x: number; y: number } | { t: 'adios'; id: string } | { t: 'mensaje'; x: string } | { t: 'leidos' } | { t: 'voto'; id: string; n: number };
// g: mandato, sube en cada relevo o restauración; n: cambio dentro del mandato
export interface Version { g: number; n: number; ts: number }
export type DeDirector = { t: 'copia'; v: Version; b: ArrayBuffer; fin?: boolean } | { t: 'pide' } | { t: 'mesa'; d: Partial<Mesa> } | { t: 'tirada'; d: Tirada } | { t: 'fuera' };
export interface Partida { v: 1; sala: string; escena: string; hechas: Record<string, string>; ciudad: string; pacto: string; reloj: Reloj; marcas: Record<string, boolean>; ayudas: string[]; pines: Record<string, boolean>; pjs: PJ[]; pnj: Record<string, { sup: number; agr: number; fvs: number; fva: number; conf: number; notas: string }>; fichas: Ficha[]; mapa: string; esc: Escenario; votos: Record<string, string>; notas: string; tiradas: Tirada[]; seguir: boolean; mover: boolean; vista: Vista | null; propios: { id: string; t: string; src: string; w: number; h: number }[]; ambiente: Record<string, number>; ambEn: 'auto' | 'aqui' | 'pantalla'; ambAuto: boolean; ambEsc: Record<string, Record<string, number>>; musEsc: Record<string, string>; niebla: Record<string, Niebla>; nieblaPaso: boolean; privados: Mensaje[]; voto: Votacion | null; codice: string[]; vozEn: 'auto' | 'aqui' | 'pantalla'; g: number; n: number; ts: number; diario: Apunte[]; sesiones: Sesion[]; mod: number }
