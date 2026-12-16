export type MaterialName = 'plastic' | 'painted' | 'iron' | 'steel' | 'brass' | 'stone' | 'wood' | (string & {});
export type IconName = 'check' | 'close' | 'plus' | 'minus' | 'play' | 'pause' | 'stop' | 'left' | 'right' | 'up' | 'down'
  | 'heart' | 'star' | 'menu' | 'search' | 'settings' | 'home' | 'save' | 'trash' | 'caret' | 'dot' | 'grip'
  | 'calendar' | 'clock' | 'user' | 'mail' | 'lock' | 'edit' | 'copy' | 'info' | 'warning' | 'bell' | 'folder' | 'download' | 'upload' | 'refresh' | 'cart' | 'eye' | 'sun'
  | 'moon' | 'flag' | 'pin' | 'link' | 'share' | 'camera' | 'image' | 'music' | 'volume' | 'mute' | 'phone' | 'chat' | 'send' | 'key' | 'gift' | 'trophy' | 'flame' | 'bolt'
  | 'shield' | 'filter' | 'list' | 'grid' | 'chart' | 'code' | 'book' | 'truck' | 'undo' | 'redo' | 'exit' | 'more' | 'help' | (string & {});
export type Lettering = 'engraved' | 'raised' | 'lit';
export type Kind = 'button' | 'tab' | 'checkbox' | 'radio' | 'switch' | 'slider' | 'progress' | 'field' | 'panel' | 'text' | 'badge' | 'lamp' | 'segment' | 'knob' | 'spinner' | 'divider';

/** How an element looks. In HTML each one is an attribute: textScale -> data-r3d-text-scale. */
export interface Look {
  material?: MaterialName;
  /** A palette name such as 'rust' or 'sky-dark', or any CSS colour except var(). Replaces the material's own colour. */
  color?: string;
  /** Label colour; on lit parts, the colour of the light. */
  ink?: string;
  lettering?: Lettering;
  /** Whole-number label size, 1 to 8. */
  textScale?: number;
  /** CSS pixels per art pixel, 1 to 12. Default 3. */
  pixel?: number;
  /** Brightness steps in the palette, 3 to 64. Default 16. */
  shades?: number;
  /** 0 to 1. Default 0.6. */
  dither?: number;
  icon?: IconName;
  /** Buttons only. */
  shape?: 'round';
  /** Panels only: how far one stands off the wall, 1 to 5. */
  depth?: number;
  /** A standing effect along the top edge. */
  fx?: 'sparks' | 'embers' | 'smoke' | 'fire';
}
export interface MountOptions extends Look { variant?: 'inset' | 'flat' | 'cycle'; on?: boolean }

export interface LightOptions {
  /** Position in the viewport, 0 to 1. */
  x?: number; y?: number;
  /** Sit over this element instead of at x, y. */
  anchor?: Element | null;
  /** Chase the pointer. */
  follow?: boolean;
  /** CSS pixels in front of the page; lower makes longer shadows. Default 150. */
  height?: number;
  /** CSS pixels at which half the strength is left. Default 420. */
  range?: number;
  color?: string;
  intensity?: number;
  /** 0 to 1: wavers like a flame. Default 0. */
  flicker?: number;
}
export interface LightHandle { set(options: LightOptions): LightHandle; remove(): void; readonly options: Required<LightOptions> }

export interface MaterialSpec {
  color: string; accent?: string;
  metal?: number; rough?: number; grain?: number; bump?: number; wear?: number;
  texture?: 'smooth' | 'brushed' | 'stone' | 'wood';
}
export interface Component { readonly el: HTMLElement; readonly kind: Kind; refresh(): void; destroy(): void }

export const version: string;
export const light: { set(options: LightOptions): typeof light; readonly options: Required<LightOptions> | null };
export const names: { readonly components: string[]; readonly materials: string[]; readonly icons: string[] };
export function start(): void;
export function scan(root?: Document | Element): void;
export function mount(el: HTMLElement | string, kind?: Kind, options?: MountOptions): Component | null;
export function unmount(el: Element): void;
export function refresh(el: Element): void;
export function configure(options: Omit<Look, 'icon' | 'shape' | 'fx' | 'depth'> & { ambient?: number; /** Sparks and dust: 0 none, 1 default, 2 twice as much. */ effects?: number }): void;
export function defineMaterial(name: string, spec: MaterialSpec): void;
export function defineIcon(name: string, rows: string[]): void;
/** At most 4 lights, counting the pointer lamp. */
export function addLight(options?: LightOptions): LightHandle;
/** Returns a function that closes it. duration 0 keeps it open. */
export function toast(message: string | Node, options?: {
  material?: MaterialName; color?: string; duration?: number; action?: { label: string; onClick?(): void }; onClose?(): void;
}): () => void;
export function clearToasts(): void;
/** Fifteen names, each also with -dark and -light. */
export const palette: Record<string, string>;
/** A ring of light spreading inside an element. */
export function wave(el: Element, at?: { x: number; y: number }, color?: string): void;
export interface BurstOptions {
  kind?: 'sparks' | 'embers' | 'chips' | 'dust' | 'smoke' | 'glint';
  count?: number; color?: string;
  /** Degrees: 0 is right, -90 is up. */
  angle?: number; spread?: number;
  /** 1 is normal. */
  speed?: number;
  /** Strength of the light the particles carry; 0 for none. */
  light?: number;
  /** Which edge of the element they come from. */
  from?: 'middle' | 'top' | 'bottom';
}
/** Throw particles from an element, a selector, or a point in the viewport. */
export function burst(target: Element | string | { x: number; y: number }, options?: BurstOptions): void;
/** A short stepped shake. */
export function jolt(el: Element): void;
/** The page's lights stutter on. Resolves when they are steady. */
export function powerUp(): Promise<void>;
export interface Theme { ground: string; text: string; lamp: LightOptions; ambient: number; /** Set it when the wall is pale. */ light?: boolean }
export const themes: Record<string, Theme>;
export function theme(name: 'workshop' | 'night' | 'foundry' | 'moss' | 'daylight' | (string & {})): void;
/** Darken the page except for one element, with a note beside it. Resolves when dismissed. */
export function spotlight(target: Element | string, options?: { title?: string; text?: string; button?: string }): Promise<void>;
export function lightbox(src: string, alt?: string): void;
export function count(input: HTMLInputElement | HTMLTextAreaElement): void;
export function neighbourTab(tab: Element, key: string): HTMLElement | null;
