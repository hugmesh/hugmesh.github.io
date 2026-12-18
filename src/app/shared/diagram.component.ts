import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { buildExportBar } from './diagram-tools';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';
import { IconName } from './icons';

/** One box in a diagram: an icon, a short label, and one line saying what it is. */
export interface DiagramNode {
  readonly icon: IconName;
  readonly label: string;
  readonly note?: string;
  /** A page that explains this box. */
  readonly route?: string;
}

/**
 * One row of boxes. `join` says how the boxes in the row relate:
 * `then` draws arrows (a sequence), `and` draws plus signs (things that go
 * together), `or` draws "or" (alternatives), `none` just lines them up.
 */
export interface DiagramRow {
  readonly title?: string;
  readonly join: 'then' | 'and' | 'or' | 'none';
  readonly nodes: readonly DiagramNode[];
  /** A colour for the row's icons and edges, from the site palette. */
  readonly accent?: string;
}

export interface Diagram {
  /** The window title, 90s style: a made-up file name. */
  readonly file: string;
  /** What the whole picture shows, in one sentence. Also its accessible name. */
  readonly title: string;
  readonly rows: readonly DiagramRow[];
  /** How one row leads to the next: an arrow down, or nothing. */
  readonly between?: 'then' | 'none';
  readonly caption?: string;
}

/**
 * A diagram drawn from data: rows of icon boxes joined by arrows, pluses or
 * "or"s. HTML, not a picture, so it reflows on a phone, a screen reader reads it
 * as the ordered lists it is, and every box can link to the page about it.
 */
@Component({
  selector: 'hug-diagram',
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let d = diagram();
    <figure class="win dgm" [attr.aria-label]="d.title">
      <div class="win-bar" aria-hidden="true">
        <span class="win-title">{{ d.file }}</span>
        <span class="win-btns"><i></i><i></i><i></i></span>
      </div>
      <div class="win-body">
        <p class="dgm-title">{{ d.title }}</p>
        @for (row of d.rows; track $index; let last = $last) {
          <div class="row" [style.--row-accent]="row.accent ?? null">
            @if (row.title) {
              <p class="row-title pixel">{{ row.title }}</p>
            }
            <ol class="nodes" [class.seq]="row.join === 'then'">
              @for (n of row.nodes; track n.label; let lastNode = $last) {
                <li class="node">
                  @if (n.route) {
                    <a class="box" [routerLink]="n.route">
                      <span class="ic"><hug-icon [name]="n.icon" /></span>
                      <strong>{{ n.label }}</strong>
                      @if (n.note) { <span class="note">{{ n.note }}</span> }
                    </a>
                  } @else {
                    <span class="box">
                      <span class="ic"><hug-icon [name]="n.icon" /></span>
                      <strong>{{ n.label }}</strong>
                      @if (n.note) { <span class="note">{{ n.note }}</span> }
                    </span>
                  }
                </li>
                @if (!lastNode && row.join !== 'none') {
                  <li class="join" aria-hidden="true">
                    @switch (row.join) {
                      @case ('then') { <span class="arrow">➜</span> }
                      @case ('and') { <span class="plus">+</span> }
                      @case ('or') { <span class="or pixel">or</span> }
                    }
                  </li>
                }
              }
            </ol>
          </div>
          @if (!last && d.between !== 'none') {
            <div class="down" aria-hidden="true">
              <svg viewBox="0 0 24 32"><path d="M12 2v24m-8-8 8 8 8-8" fill="none" stroke="currentColor"
                stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </div>
          }
        }
        @if (d.caption) {
          <p class="dgm-caption">{{ d.caption }}</p>
        }
      </div>
    </figure>
  `,
  styleUrl: './diagram.component.scss',
})
export class DiagramComponent {
  readonly diagram = input.required<Diagram>();

  constructor() {
    // The copy / save / open bar (diagram-tools.ts) under the title bar. Added
    // once drawn; the export leaves the bar itself out of the picture.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      const figure = host.querySelector<HTMLElement>('figure.dgm');
      if (!figure || figure.querySelector('.dg-bar')) return;
      figure.querySelector('.win-bar')?.after(buildExportBar(figure, this.diagram().title));
    });
  }
}
