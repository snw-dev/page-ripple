export interface RippleOptions {
  /** Largest pixel offset at the start of the ripple. Default 60. */
  strength?: number;
  /** Length of the ripple in ms. Default 1100. */
  duration?: number;
  /** Number of wave crests. Default 5. */
  rings?: number;
  /** Element to ripple. Default: <html> (the whole page, fixed headers included). */
  target?: HTMLElement | null;
  /** 'respect' (default) skips the ripple for prefers-reduced-motion; 'ignore' always plays. */
  reducedMotion?: 'respect' | 'ignore';
}

export interface AttachOptions extends RippleOptions {
  /** DOM event to ripple on. Default 'click'. */
  on?: string;
  /** Call preventDefault() on the event (e.g. to replace the right-click menu). Default false. */
  preventDefault?: boolean;
}

/** Ripple the page from a viewport point. Resolves when the ripple ends. */
export function ripple(x: number, y: number, options?: RippleOptions): Promise<void>;

/** Ripple on every matching event. Returns a function that removes the listener. */
export function attachRipple(options?: AttachOptions): () => void;

export default ripple;
