import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconName, iconUrl } from './icons';

/**
 * One Lucide icon, painted in the current text colour. Always decorative: the
 * words beside it carry the meaning, so it is hidden from assistive tech.
 */
@Component({
  selector: 'hug-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[style.--hug-icon]': 'url()',
  },
  template: '',
  styles: `
    :host {
      display: inline-block;
      flex: none;
      width: 1.5rem;
      height: 1.5rem;
      background: currentColor;
      -webkit-mask: var(--hug-icon) center / contain no-repeat;
      mask: var(--hug-icon) center / contain no-repeat;
    }
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly url = computed(() => iconUrl(this.name()));
}
