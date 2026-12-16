import type * as React from 'react';
import type { JSX, ComponentPropsWithoutRef, ForwardRefExoticComponent, ReactNode, RefAttributes, RefObject, ReactElement, CSSProperties } from 'react';
import type { Look, LightOptions, LightHandle } from 'real3d';

export { configure, defineMaterial, defineIcon, addLight, light, toast, clearToasts, palette, wave, refresh, theme, themes, spotlight, lightbox, burst, jolt, powerUp } from 'real3d';

type Own = Look & {
  /** Tooltip shown on hover and keyboard focus. "#id" copies a <template>. */ tip?: string;
  tipSide?: 'top' | 'bottom' | 'left' | 'right';
  /** A ring of light where it is pressed; a string sets its colour. */ waves?: boolean | string;
};
type Native<Tag extends keyof JSX.IntrinsicElements, Omitted extends string = never> =
  Omit<ComponentPropsWithoutRef<Tag>, keyof Own | Omitted> & Own;
type C<P, E> = ForwardRefExoticComponent<P & RefAttributes<E>>;
type Labelled = { /** Text above the control, tied to it for screen readers. */ label?: ReactNode };

/** `pressed` makes it a toggle button. */
export const Button: C<Native<'button'> & { variant?: 'flat'; pressed?: boolean; /** Renders a link. */ href?: string; target?: string; rel?: string }, HTMLButtonElement>;
/** One short line of solid lit letters. `as` is the tag, 'h2' by default. */
export const Text: C<Native<'h2'> & { as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' }, HTMLElement>;
export const Panel: C<Native<'div'> & { as?: string; variant?: 'inset' }, HTMLDivElement>;
export const Badge: C<Native<'span'>, HTMLSpanElement>;
export const Lamp: C<Native<'span'> & { on?: boolean; label?: string }, HTMLSpanElement>;
/** Children are the label. `ref` is the native input. */
export const Checkbox: C<Native<'input', 'type'> & { /** Half on. */ indeterminate?: boolean }, HTMLInputElement>;
export const Radio: C<Native<'input', 'type'>, HTMLInputElement>;
export const Switch: C<Native<'input', 'type'>, HTMLInputElement>;
type Noted = Labelled & { /** Shows how much has been typed, against maxLength. */ counter?: boolean; hint?: ReactNode; /** Marks the field invalid and says why. */ error?: ReactNode; success?: ReactNode };
export const Input: C<Native<'input'> & Noted, HTMLInputElement>;
export const Textarea: C<Native<'textarea'> & Noted, HTMLTextAreaElement>;
export const Select: C<Native<'select'> & Noted, HTMLSelectElement>;
/** A number with minus and plus keys. */
export const Stepper: C<Native<'input', 'type'> & Noted, HTMLInputElement>;
/** `value` is 'YYYY-MM-DD'. */
export const DatePicker: C<Native<'input', 'type'> & Noted & { /** Weekdays that cannot be picked, 0 = Sunday. */ closed?: number[] }, HTMLInputElement>;
/** `value` is 'HH:MM'. `step` is in seconds, 300 by default. */
export const TimePicker: C<Native<'input', 'type'> & Noted, HTMLInputElement>;
export const MultiSelect: C<Native<'select', 'multiple'> & Noted, HTMLSelectElement>;
export const Autocomplete: C<Native<'input', 'list'> & Noted & { options: (string | { value: string; image?: string })[]; /** Keep the order of options instead of best match first. */ sort?: 'none' }, HTMLInputElement>;
/** Two thumbs on one track. */
export function RangeSlider(props: Look & {
  value: [number, number]; onChange(value: [number, number]): void; label?: string; min?: number; max?: number; step?: number; disabled?: boolean;
  /** Names of the two thumbs for screen readers. */ labels?: [string, string]; className?: string; style?: CSSProperties;
}): ReactElement;
export function ChipInput(props: Look & { value: string[]; onChange(value: string[]): void; name?: string; label?: ReactNode; placeholder?: string }): ReactElement;
export const Knob: C<Native<'input', 'type'> & Labelled, HTMLInputElement>;
export const Slider: C<Native<'input', 'type'> & Labelled, HTMLInputElement>;
/** Omit `value` while the amount is unknown. */
export const Progress: C<Native<'progress'> & Labelled, HTMLProgressElement>;
export function Tabs(props: Look & {
  tabs: { id: string; label: string; content: ReactNode; disabled?: boolean }[];
  value: string; onChange(id: string): void;
  /** Accessible name for the tab list. */ label?: string;
  /** Panels sit side by side and can be swiped. */ swipe?: boolean; /** Tabs share the full width. */ fill?: boolean;
  className?: string; style?: CSSProperties;
}): ReactElement;
type Modal = Omit<Native<'dialog'>, 'open' | 'onClose'> & { open: boolean; onClose?(): void; /** Stays in sight while the rest scrolls. */ footer?: ReactNode };
export const Dialog: C<Modal, HTMLDialogElement>;
export const Sheet: C<Modal, HTMLDialogElement>;
export const Drawer: C<Modal & { side?: 'left' | 'right'; /** Fills the window. */ full?: boolean; /** Calls onOpen when a finger is drawn in from that side. */ edge?: boolean; onOpen?(): void }, HTMLDialogElement>;
export function Segmented(props: Look & {
  options: (string | { value: string; label: string; disabled?: boolean })[]; value: string; onChange(value: string): void;
  /** Accessible name for the group. */ label?: string; name?: string; disabled?: boolean; className?: string; style?: CSSProperties;
}): ReactElement;
export type MenuItem = 'separator' | { label: ReactNode; /** At the far end, e.g. a Badge. */ end?: ReactNode; onSelect?(): void; href?: string; disabled?: boolean };
export function Menu(props: Omit<Native<'button'>, 'children'> & { label?: string; items: MenuItem[]; /** Also open under the pointer. */ hover?: boolean; onOpenChange?(open: boolean): void }): ReactElement;
export function Alert(props: Omit<Native<'div'>, 'title'> & { tone?: 'info' | 'success' | 'warning' | 'danger'; title?: ReactNode }): ReactElement;
export interface Column<R> { key: string; label: ReactNode; numeric?: boolean; sortable?: boolean; render?(row: R): ReactNode }
export function Table<R extends object>(props: {
  columns: Column<R>[]; rows: R[]; caption?: ReactNode; material?: Look['material']; variant?: 'inset'; className?: string; style?: CSSProperties;
  striped?: boolean; centered?: boolean; /** Rows become blocks on phones. */ stack?: boolean;
}): ReactElement;
/** `page` counts from 1. */
export function Pagination(props: Look & { page: number; pages: number; onChange(page: number): void; label?: string }): ReactElement;
export function Breadcrumbs(props: { items: { label: ReactNode; href?: string; onClick?(e: React.MouseEvent): void }[]; label?: string }): ReactElement;
export const Divider: C<Native<'div'>, HTMLDivElement>;
export const Spinner: C<Native<'span'> & { label?: string; /** Changes colour as it turns. */ variant?: 'cycle' }, HTMLSpanElement>;
type Layout = Omit<ComponentPropsWithoutRef<'div'>, never> & { as?: 'div' | 'section' | 'main' | 'header' | 'footer' | 'nav' | 'form' | 'ul'; gap?: number | string };
export const Stack: C<Layout, HTMLElement>;
export const Row: C<Layout, HTMLElement>;
export const Grid: C<Layout & { min?: number | string }, HTMLElement>;
export const Accordion: C<Look & {
  title: string; children?: ReactNode; open?: boolean; defaultOpen?: boolean; onToggle?(open: boolean): void;
  className?: string; style?: CSSProperties;
}, HTMLDetailsElement>;
export function useLight(options: LightOptions): RefObject<LightHandle | null>;

// Whole pages
type Surface = Pick<Look, 'material' | 'color' | 'pixel'>;
export interface NavLink { label: ReactNode; href: string; current?: boolean; onClick?(e: React.MouseEvent): void }
export const Container: C<Layout, HTMLElement>;
export const Prose: C<Layout, HTMLElement>;
export function Section(props: Omit<ComponentPropsWithoutRef<'section'>, 'title'> & { title?: string; lead?: ReactNode; center?: boolean; material?: Look['material'] }): ReactElement;
export function Navbar(props: { brand: ReactNode; brandHref?: string; links?: NavLink[]; children?: ReactNode; material?: Look['material']; className?: string; label?: string;
  /** Brand in the middle. */ center?: boolean; /** Links at the far end. */ end?: boolean; search?: ReactNode; /** A second row. */ tabs?: ReactNode }): ReactElement;
export function Footer(props: { groups?: { title: string; links: { label: string; href: string }[] }[]; children?: ReactNode; material?: Look['material']; className?: string }): ReactElement;
export function Hero(props: { title: string; lead?: ReactNode; actions?: ReactNode; media?: ReactNode; material?: Look['material']; textScale?: number; className?: string }): ReactElement;
export function Frame(props: Surface & { src?: string; alt?: string; caption?: ReactNode; width?: number; height?: number; className?: string; /** Use instead of src for video or custom media. */ children?: ReactNode }): ReactElement;
export function Card(props: Omit<Native<'div'>, 'title'> & { title?: string; image?: string; imageAlt?: string; badge?: string; actions?: ReactNode; frameMaterial?: Look['material'];
  /** Picture on the left. */ side?: boolean; size?: 'small' | 'medium' | 'large'; /** A round button on the edge of the picture. */ fab?: { label: string; icon?: Look['icon']; onClick?(): void } }): ReactElement;
export function Avatar(props: Surface & { name: string; src?: string; size?: number; className?: string; style?: CSSProperties }): ReactElement;
export function Stat(props: { value: string | number; label: ReactNode; hint?: ReactNode; material?: Look['material']; className?: string }): ReactElement;
export function Quote(props: Surface & { children: ReactNode; name?: string; role?: string; avatar?: string; className?: string }): ReactElement;
export function Steps(props: { items: { title: ReactNode; text: ReactNode }[]; material?: Look['material']; className?: string }): ReactElement;
export function Tag(props: { children: string; image?: string; onRemove?(): void; className?: string }): ReactElement;
export function CodeBlock(props: Surface & { children: string; label?: string }): ReactElement;
export function EmptyState(props: Surface & { title: string; children?: ReactNode; action?: ReactNode }): ReactElement;
export function Skeleton(props: { width?: number | string; height?: number; lines?: number }): ReactElement;
export function Carousel(props: { children: ReactNode; label: string; itemWidth?: number }): ReactElement;
export function Slideshow(props: { children: ReactNode; label: string; /** Milliseconds per slide. */ auto?: number; dots?: boolean; /** Fills the window. */ full?: boolean; height?: number | string }): ReactElement;
export function Slide(props: { src: string; alt?: string; title?: string; /** Words in the middle instead of at the bottom. */ middle?: boolean; children?: ReactNode }): ReactElement;
export function Coverflow(props: { children: ReactNode; label: string; itemWidth?: number; height?: number; onChange?(front: number): void }): ReactElement;
export interface DialAction { icon: Look['icon']; label: string; onClick?(): void; material?: Look['material'] }
export function SpeedDial(props: Look & { label: string; actions: DialAction[]; side?: 'up' | 'down' | 'left' | 'right'; /** Also open under the pointer. */ hover?: boolean;
  /** Opens as a bar along the bottom of the window. */ toolbar?: boolean; /** Stays in the corner of the window. */ fixed?: boolean; className?: string }): ReactElement;
export interface Fold { title: ReactNode; content: ReactNode; start?: ReactNode; end?: ReactNode; material?: Look['material']; open?: boolean }
export function Collapsible(props: Look & { items: Fold[]; /** Several may be open. */ expandable?: boolean; popout?: boolean; className?: string }): ReactElement;
export function UserCard(props: { name: ReactNode; text?: ReactNode; src?: string }): ReactElement;
export function Icon(props: Look & { name: Look['icon']; label?: string; className?: string }): ReactElement;
export interface ListItem { key?: string | number; title?: ReactNode; text?: ReactNode; start?: ReactNode; end?: ReactNode; href?: string; onClick?(e: React.MouseEvent): void; /** Adds a dismiss button and swiping. Remove the item from your list when it is called. */ onDismiss?(): void; current?: boolean; heading?: boolean }
export function List(props: Surface & { items: ListItem[]; className?: string }): ReactElement;
export const Fab: C<Native<'button'>, HTMLButtonElement>;
export function Reveal(props: Look & { label?: string; children: ReactNode }): ReactElement;
export function Zoom(props: Surface & { src: string; alt: string; full?: string; caption?: ReactNode }): ReactElement;
export function Parallax(props: { src: string; alt?: string; height?: number | string; children?: ReactNode; className?: string }): ReactElement;
export const Columns: C<Layout, HTMLElement>;
export function Col(props: ComponentPropsWithoutRef<'div'> & { /** 1 to 12. */ span?: number; /** Width on phones, 1 to 12. */ small?: number; /** Width on tablets. */ medium?: number; /** Column it starts in. */ at?: number; order?: number }): ReactElement;
export function Contents(props: { links: { label: ReactNode; href: string }[]; label?: string }): ReactElement;
export function AppLayout(props: { title?: string; links: NavLink[]; sidebar?: ReactNode; children?: ReactNode; material?: Look['material']; label?: string }): ReactElement;
