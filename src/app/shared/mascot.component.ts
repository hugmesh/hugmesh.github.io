import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Mochi, the HugMesh dragon: a fluffy little dragon hugging the mesh — the
 * three-dot mark — because that is the whole idea.
 *
 * Drawn here as inline SVG so it stays sharp at every size, needs no request,
 * and takes the site's colours. It is decoration unless a caller gives it a
 * label: with no `label` it is aria-hidden and the page reads as if it were not
 * there.
 *
 * `wave` makes the wing flap and the tail swish. Reduced motion stops both
 * (the global reduced-motion rule in styles.scss).
 */
@Component({
  selector: 'hug-mascot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.wave]': 'wave()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
  template: `
    <svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
      <defs>
        <radialGradient id="mochi-body" cx="45%" cy="35%" r="70%">
          <stop offset="0" stop-color="#efe4ff" />
          <stop offset="0.6" stop-color="#d0b4f5" />
          <stop offset="1" stop-color="#a985e0" />
        </radialGradient>
        <radialGradient id="mochi-belly" cx="50%" cy="40%" r="60%">
          <stop offset="0" stop-color="#fffdf2" />
          <stop offset="1" stop-color="#fff1c9" />
        </radialGradient>
        <linearGradient id="mochi-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#b388ff" />
          <stop offset="1" stop-color="#6bc7ff" />
        </linearGradient>
        <radialGradient id="mochi-orb" cx="40%" cy="35%" r="70%">
          <stop offset="0" stop-color="#2a2140" />
          <stop offset="1" stop-color="#0d0a14" />
        </radialGradient>
      </defs>

      <!-- tail, behind everything; the tuft at its tip is the flag -->
      <g class="tail">
        <path d="M150 182c30 6 52-6 60-26 4-10 0-18-8-14-6 3-6 14-16 20-10 6-24 6-36 4z"
              fill="url(#mochi-body)" stroke="#7d48b3" stroke-width="2.5" stroke-linejoin="round" />
        <g transform="translate(204 140) rotate(-25)">
          <ellipse cx="0" cy="-8" rx="7" ry="10" fill="#fcf434" />
          <ellipse cx="-7" cy="-2" rx="6" ry="8" fill="#ffffff" />
          <ellipse cx="7" cy="-2" rx="6" ry="8" fill="#9c59d1" />
        </g>
      </g>

      <!-- back wing -->
      <g class="wing wing-back">
        <path d="M80 92C56 70 30 72 22 84c10 2 16 8 18 16 8-4 16-2 22 4 4-6 10-10 18-12z"
              fill="url(#mochi-wing)" stroke="#5a2c94" stroke-width="2.5" stroke-linejoin="round" opacity="0.85" />
      </g>

      <!-- body -->
      <ellipse cx="120" cy="160" rx="56" ry="52" fill="url(#mochi-body)" stroke="#7d48b3" stroke-width="3" />
      <ellipse cx="120" cy="172" rx="34" ry="32" fill="url(#mochi-belly)" />

      <!-- feet -->
      <ellipse cx="92" cy="208" rx="16" ry="10" fill="url(#mochi-body)" stroke="#7d48b3" stroke-width="2.5" />
      <ellipse cx="148" cy="208" rx="16" ry="10" fill="url(#mochi-body)" stroke="#7d48b3" stroke-width="2.5" />
      <g fill="#ffc8dd">
        <circle cx="86" cy="208" r="2.6" /><circle cx="92" cy="205" r="2.6" /><circle cx="98" cy="208" r="2.6" />
        <circle cx="142" cy="208" r="2.6" /><circle cx="148" cy="205" r="2.6" /><circle cx="154" cy="208" r="2.6" />
      </g>

      <!-- front wing -->
      <g class="wing wing-front">
        <path d="M160 96c22-24 50-26 60-14-10 2-16 8-18 16-8-4-16-2-22 4-4-6-10-10-20-12z"
              fill="url(#mochi-wing)" stroke="#5a2c94" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M182 86l8 14M198 84l4 12" stroke="#5a2c94" stroke-width="1.6" stroke-linecap="round" opacity="0.6" />
      </g>

      <!-- the fluffy ruff: a ring of tufts round the neck -->
      <g fill="#fffdf2" stroke="#d9c6f5" stroke-width="2">
        <circle cx="78" cy="118" r="14" /><circle cx="92" cy="128" r="14" /><circle cx="108" cy="133" r="14" />
        <circle cx="124" cy="134" r="14" /><circle cx="140" cy="131" r="14" /><circle cx="154" cy="124" r="14" />
        <circle cx="164" cy="113" r="13" />
      </g>

      <!-- head -->
      <ellipse cx="120" cy="88" rx="50" ry="44" fill="url(#mochi-body)" stroke="#7d48b3" stroke-width="3" />

      <!-- horns, gold -->
      <path d="M92 52c-6-16-2-28 6-32 0 12 4 20 10 26z" fill="#fcf434" stroke="#b89400" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M148 52c6-16 2-28-6-32 0 12-4 20-10 26z" fill="#fcf434" stroke="#b89400" stroke-width="2.5" stroke-linejoin="round" />

      <!-- head fluff: a cowlick of three tufts -->
      <g fill="#fffdf2" stroke="#d9c6f5" stroke-width="2">
        <circle cx="110" cy="48" r="9" /><circle cx="121" cy="44" r="10" /><circle cx="132" cy="48" r="9" />
      </g>

      <!-- ear frills -->
      <path d="M72 80c-14-4-22 2-24 10 10-2 16 2 22 8z" fill="#ffc8dd" stroke="#7d48b3" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M168 80c14-4 22 2 24 10-10-2-16 2-22 8z" fill="#ffc8dd" stroke="#7d48b3" stroke-width="2.5" stroke-linejoin="round" />

      <!-- eyes: big, shiny -->
      <g class="eyes">
        <ellipse cx="101" cy="88" rx="11" ry="13" fill="#1d1430" />
        <ellipse cx="139" cy="88" rx="11" ry="13" fill="#1d1430" />
        <circle cx="105" cy="83" r="4.5" fill="#fff" /><circle cx="143" cy="83" r="4.5" fill="#fff" />
        <circle cx="97" cy="93" r="2" fill="#fff" opacity="0.8" /><circle cx="135" cy="93" r="2" fill="#fff" opacity="0.8" />
      </g>

      <!-- blush and a small happy mouth with one tiny fang -->
      <ellipse cx="86" cy="104" rx="9" ry="5" fill="#ff9ec4" opacity="0.7" />
      <ellipse cx="154" cy="104" rx="9" ry="5" fill="#ff9ec4" opacity="0.7" />
      <path d="M112 106q4 5 8 0q4 5 8 0" fill="none" stroke="#1d1430" stroke-width="2.5" stroke-linecap="round" />
      <path d="M123 107l1.5 4 1.5-3.4z" fill="#fff" />
      <!-- nostrils -->
      <circle cx="115" cy="99" r="1.5" fill="#7d48b3" /><circle cx="125" cy="99" r="1.5" fill="#7d48b3" />

      <!-- the mesh being hugged: the three-dot mark, in an orb -->
      <g class="orb">
        <circle cx="120" cy="166" r="24" fill="url(#mochi-orb)" stroke="#fcf434" stroke-width="2.5" />
        <circle cx="111" cy="160" r="7" fill="#7c4dff" />
        <circle cx="129" cy="160" r="7" fill="#b388ff" />
        <circle cx="120" cy="175" r="7" fill="#fcf434" />
      </g>

      <!-- arms, round the orb -->
      <path d="M76 146c2 14 10 24 22 28" fill="none" stroke="#7d48b3" stroke-width="15" stroke-linecap="round" />
      <path d="M76 146c2 14 10 24 22 28" fill="none" stroke="#dcc8fa" stroke-width="10" stroke-linecap="round" />
      <path d="M164 146c-2 14-10 24-22 28" fill="none" stroke="#7d48b3" stroke-width="15" stroke-linecap="round" />
      <path d="M164 146c-2 14-10 24-22 28" fill="none" stroke="#dcc8fa" stroke-width="10" stroke-linecap="round" />

      <circle cx="99" cy="174" r="7" fill="#dcc8fa" stroke="#7d48b3" stroke-width="2.5" />
      <circle cx="141" cy="174" r="7" fill="#dcc8fa" stroke="#7d48b3" stroke-width="2.5" />

      <!-- a heart, floating up -->
      <path class="heart" d="M196 40c-3-6-12-5-12 2 0 6 12 12 12 12s12-6 12-12c0-7-9-8-12-2z" fill="#ff9ec4" stroke="#fff" stroke-width="1.5" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-block;
      width: 12rem;
      aspect-ratio: 1;
      line-height: 0;
    }

    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 10px 18px rgba(156, 89, 209, 0.45));
    }

    .heart {
      transform-origin: 196px 46px;
      animation: float-heart 3.2s ease-in-out infinite;
    }

    @keyframes float-heart {
      0%, 100% { transform: translateY(0) scale(1); opacity: 0.9; }
      50% { transform: translateY(-8px) scale(1.12); opacity: 1; }
    }

    :host(.wave) .wing-front {
      transform-origin: 162px 98px;
      animation: flap 1.6s ease-in-out infinite;
    }

    :host(.wave) .tail {
      transform-origin: 150px 182px;
      animation: swish 2.4s ease-in-out infinite;
    }

    @keyframes flap {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(-12deg); }
    }

    @keyframes swish {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(6deg); }
    }
  `,
})
export class MascotComponent {
  /** An accessible name; leave empty when the dragon is only decoration. */
  readonly label = input<string>('');
  /** Flap and swish. */
  readonly wave = input<boolean>(false);
}
