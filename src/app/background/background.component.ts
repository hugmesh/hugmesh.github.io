import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  OnDestroy,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import type { SkyFactory, SkyInstance } from './mesh-sky';

/** Loads the WebGL sky (mesh-sky.ts). Dynamic, so not a byte of it is fetched
 *  for a reader with reduced motion or no WebGL; a spec substitutes it. */
export type SkyLoader = () => Promise<SkyFactory>;

export const SKY_LOADER = new InjectionToken<SkyLoader>('SKY_LOADER', {
  providedIn: 'root',
  factory: () => () => import('./mesh-sky').then((m) => m.createMeshSky),
});

export const WEBGL_PROBE = new InjectionToken<() => boolean>('WEBGL_PROBE', {
  providedIn: 'root',
  factory: () => webglAvailable,
});

/** Where the reader's pause choice is remembered between visits. */
const PAUSE_KEY = 'hug-docs-bg-paused';

/**
 * The site's decorative backdrop: a CSS gradient wash (background.component.scss)
 * with the WebGL mesh sky (mesh-sky.ts) on top: the drifting mesh, Mochi's
 * sparkle trail and the horizon mist.
 *
 * DEGRADATION IS THE DESIGN. The CSS wash is painted before any of this class
 * runs, and every path that can fail — reduced motion, no WebGL, a chunk that
 * will not load, an init that throws, a reader who pressed pause — lands back on
 * it. There is no state in which the backdrop is blank.
 */
@Component({
  selector: 'hug-background',
  templateUrl: './background.component.html',
  styleUrl: './background.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackgroundComponent implements AfterViewInit, OnDestroy {
  private readonly loader = inject(SKY_LOADER);
  private readonly hasWebgl = inject(WEBGL_PROBE);

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('canvas');

  /** The effect layer, once it exists. Null covers "not started", "refused" and
   *  "torn down" alike — nothing else needs to tell those apart. */
  private instance: SkyInstance | null = null;
  /** Bumped on every start/stop so a load that resolves AFTER a teardown knows
   *  it is stale and destroys itself instead of attaching to a dead element. */
  private generation = 0;

  readonly paused = signal(readPaused());

  ngAfterViewInit(): void {
    if (!this.paused()) void this.start();
  }

  ngOnDestroy(): void {
    this.stop();
  }

  /** Reader-facing pause/play. The choice persists, because a reader who turns
   *  the animation off wants it off on the next page too, not just this one. */
  toggle(): void {
    const next = !this.paused();
    this.paused.set(next);
    writePaused(next);
    if (next) this.stop();
    else void this.start();
  }

  private async start(): Promise<void> {
    if (this.instance) return;
    if (prefersReducedMotion()) return;
    if (!this.hasWebgl()) return;

    const token = ++this.generation;
    let create: SkyFactory;
    try {
      create = await this.loader();
    } catch {
      return; // The CSS wash is already on screen; nothing to report.
    }
    if (token !== this.generation) return;

    // The sky drives its own requestAnimationFrame loop. The app is ZONELESS, so
    // nothing patches rAF and the loop is invisible to change detection.
    try {
      this.instance = create(this.host().nativeElement);
    } catch {
      this.instance = null; // no context, a shader that will not compile: the wash stays
    }
  }

  private stop(): void {
    this.generation += 1;
    const live = this.instance;
    this.instance = null;
    try {
      live?.destroy();
    } catch {
      /* a context already lost throws on destroy; nothing left to clean up */
    }
  }
}

function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Storage access is wrapped: a browser in "block all cookies" mode THROWS on
 *  localStorage rather than returning null, and a decorative preference must
 *  never be able to break the page. */
function readPaused(): boolean {
  try {
    return localStorage.getItem(PAUSE_KEY) === '1';
  } catch {
    return false;
  }
}

function writePaused(value: boolean): void {
  try {
    localStorage.setItem(PAUSE_KEY, value ? '1' : '0');
  } catch {
    /* preference simply does not persist */
  }
}

/**
 * Whether this browser can run the sky. Probed BEFORE the loader: a machine with
 * WebGL disabled by policy should not download the module to find out. Wrapped,
 * because such a browser can THROW from getContext rather than return null.
 */
export function webglAvailable(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl');
  } catch {
    return false;
  }
}
