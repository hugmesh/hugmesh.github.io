import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core';
import { buildExportBar } from './diagram-tools';
import { RouterLink } from '@angular/router';

/** A real screenshot of the real software, never a mockup. */
export interface Capture {
  readonly id: string;
  readonly file: string;
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
}

/**
 * "What it runs on": the hardware story.
 *
 * One diagram, drawn here as inline SVG so it stays text (greppable, themeable,
 * honest about being a diagram), beside the sign-in page your people see, and
 * under them a small gallery of the services running.
 *
 * This replaced a seven-slide carousel. Its "phone" slide framed a capture whose
 * form ran off the right edge of the picture and whose lower half was empty, so
 * the box looked broken however it was styled. The sign-in page is now the
 * desktop capture, shown whole.
 */
@Component({
  selector: 'hug-machines',
  imports: [RouterLink],
  templateUrl: './machines.component.html',
  styleUrl: './machines.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MachinesComponent {
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      const figure = host.querySelector<HTMLElement>('figure.diagram');
      if (!figure || figure.querySelector('.dg-bar')) return;
      figure.querySelector('.win-bar')?.after(buildExportBar(figure, 'What a mesh runs on'));
    });
  }

  readonly login: Capture = {
    id: 'login',
    file: 'sign-in.png',
    src: 'assets/img/captures/shot-login.jpg',
    alt: 'The sign-in page of a running mesh: the HugMesh wordmark over a pastel gradient, and a card with username and password fields and a Sign in button',
    caption: 'The sign-in page your people see, captured from a running mesh.',
  };

  readonly gallery: readonly Capture[] = [
    {
      id: 'chat',
      file: 'chat.png',
      src: 'assets/img/captures/shot-matrix-group.jpg',
      alt: 'A three-member Matrix group room with messages from each member and a members panel',
      caption: 'Three friends in a group chat.',
    },
    {
      id: 'fediverse',
      file: 'fediverse.png',
      src: 'assets/img/captures/shot-mastodon.jpg',
      alt: 'The Akkoma home timeline with a compose box and a published post',
      caption: 'The fediverse, under your own domain.',
    },
    {
      id: 'console',
      file: 'go-live.png',
      src: 'assets/img/captures/shot-owncast-console.jpg',
      alt: 'The Owncast admin console with the stream ONLINE, one viewer, and the inbound 1280 by 720 stream details',
      caption: 'Going live: the stream is online and someone is watching.',
    },
    {
      id: 'avatar-cam',
      file: 'avatar-cam.png',
      src: 'assets/img/captures/shot-avatar-cam.jpg',
      alt: 'The Avatar cam: a 2D avatar made in the Character Forge on a green screen, mouth open, above the avatar, expression and background pickers',
      caption: 'Stream as your own 2D avatar. Its mouth moves with your voice.',
    },
  ];
}
