import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, viewChild } from '@angular/core';
import { SECTION_SCENES, buildScene, hash, lineOf } from './mochi-scene';

/**
 * Mochi doing a job that fits the section, for a section's intro page
 * (mochi-scene.ts has the scenes and the drawing). The line it says is picked
 * from the section id, so a section always says the same thing.
 */
@Component({
  selector: 'hug-mochi-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #host></div>`,
  styles: `:host { display: block; }`,
})
export class MochiSceneComponent {
  private readonly doc = inject(DOCUMENT);
  /** A section id (see sections.ts). An unknown one draws nothing. */
  readonly section = input.required<string>();
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');

  constructor() {
    effect(() => {
      const el = this.host().nativeElement;
      const id = this.section();
      const scene = SECTION_SCENES[id];
      el.replaceChildren(...(scene ? [buildScene(this.doc, scene, lineOf(scene, hash(id)))] : []));
    });
  }
}
