import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Where Mochi's artwork lives: one file, served as-is and offered for download. */
export const MOCHI_SVG = 'assets/mascot/mochi.svg';
export const MOCHI_PNG = 'assets/mascot/mochi.png';
/** The CC BY 4.0 credit, word for word as assets/mascot/LICENSE.txt asks for it. */
export const MOCHI_CREDIT = 'Mochi, the HugMesh dragon, by HugMesh contributors';
export const MOCHI_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/**
 * Mochi, the HugMesh dragon: a fluffy little dragon hugging the mesh (the
 * three-dot mark), because that is the whole idea.
 *
 * The artwork is one standalone SVG file, assets/mascot/mochi.svg, and this
 * component shows it as an image. The animation (bob, breath, blinks, wings,
 * tail, the mesh dots lighting in turn, floating hearts) is CSS inside that
 * file, so Mochi moves the same here, opened in a browser tab, or downloaded and
 * used elsewhere; it stops for reduced motion. The file carries its CC BY 4.0
 * licence in its metadata.
 *
 * Decoration unless given a `label`: with none the image has empty alt text and
 * the page reads as if it were not there. `wave` adds a happy hop now and then.
 */
@Component({
  selector: 'hug-mascot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.wave]': 'wave()' },
  template: `<img [src]="src" [attr.alt]="label()" [attr.aria-hidden]="label() ? null : 'true'" draggable="true" decoding="async" />`,
  styles: `
    :host {
      display: inline-block;
      width: 12rem;
      aspect-ratio: 1;
      line-height: 0;
    }

    img {
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 10px 18px rgba(156, 89, 209, 0.45));
      transition: transform 0.25s ease;
    }

    :host(:hover) img {
      transform: scale(1.04) rotate(-2deg);
    }

    :host(.wave) img {
      transform-origin: 50% 100%;
      animation: hop 6s ease-in-out infinite;
    }

    @keyframes hop {
      0%, 86%, 100% { transform: translateY(0) scale(1, 1); }
      89% { transform: translateY(0) scale(1.06, 0.94); }
      93% { transform: translateY(-14px) scale(0.97, 1.04); }
      97% { transform: translateY(0) scale(1.04, 0.96); }
    }
  `,
})
export class MascotComponent {
  readonly src = MOCHI_SVG;
  /** An accessible name; leave empty when the dragon is only decoration. */
  readonly label = input<string>('');
  /** A happy hop every few seconds. */
  readonly wave = input<boolean>(false);
}
