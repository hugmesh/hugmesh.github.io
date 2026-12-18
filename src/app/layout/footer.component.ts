import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SECTIONS } from '../content/sections';
import { MascotComponent, MOCHI_CREDIT, MOCHI_LICENSE_URL, MOCHI_PNG, MOCHI_SVG } from '../shared/mascot.component';

@Component({
  selector: 'hug-footer',
  imports: [RouterLink, MascotComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  readonly sections = SECTIONS;
  /** Rendered as a static string rather than `new Date()`: the site is a static
   *  build, so a client-side year would silently disagree with the copy in the
   *  build artefact and with search-engine caches. */
  readonly year = '2026';
  readonly mochiCredit = MOCHI_CREDIT;
  readonly mochiLicense = MOCHI_LICENSE_URL;
  readonly mochiSvg = MOCHI_SVG;
  readonly mochiPng = MOCHI_PNG;
}
