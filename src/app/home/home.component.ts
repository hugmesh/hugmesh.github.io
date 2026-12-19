import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentService } from '../content/content.service';
import { CLUSTERS, SECTIONS } from '../content/sections';
import { navMap, resolveGroups } from '../content/nav';
import { PlatformRailComponent } from '../shared/platform-rail.component';
import { MachinesComponent } from '../shared/machines.component';
import { MascotComponent } from '../shared/mascot.component';
import { IconComponent } from '../shared/icon.component';
import { IconName } from '../shared/icons';
import { ReleasesService } from '../downloads/releases.service';

/** One of the services a mesh stands up — "world" is reserved for the mesh
 *  itself, the whole world it hosts for its people. Pastels key the cards;
 *  every one is AAA against --hug-bg-0 (measured, not assumed — _tokens.scss). */
interface MeshService {
  readonly name: string;
  readonly blurb: string;
  readonly accent: string;
  /** A Lucide icon, painted in the service's accent. */
  readonly icon: IconName;
  /** Where the docs explain it. */
  readonly route: string;
  /** A real capture of the service running: the e2e suite's, a live one, or
   *  the real UI staged locally on fixture data. Never a mockup. */
  readonly shot?: string;
  readonly shotAlt?: string;
}

/**
 * The front door.
 *
 * WHAT THIS PAGE IS FOR. A visitor who has never heard of HugMesh should learn
 * what it makes, see that it runs on their machine, and leave with the Studio —
 * in that order, without scrolling to find any of it. Everything else on the
 * page is subordinate to that.
 *
 * THE MAIN CALL TO ACTION IS THE DOWNLOAD. The hero's first button goes to
 * /downloads, which hands the visitor the build for their system. The version
 * line under it is read from `assets/releases.json` (the same data the Downloads
 * page shows), so the front door never names a version that was not published,
 * and says nothing at all when nothing is.
 */
@Component({
  selector: 'hug-home',
  imports: [RouterLink, PlatformRailComponent, MachinesComponent, MascotComponent, IconComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  /** Glass shards flying out of the hero portal toward the reader: where each
   *  ends up (x, y), how far it turns, and its delay. */
  protected readonly shards = [
    { x: '-7.5rem', y: '-4rem', r: '-160deg', d: '0s' },
    { x: '6.8rem', y: '-5.2rem', r: '210deg', d: '-1.1s' },
    { x: '-8.4rem', y: '2.6rem', r: '120deg', d: '-2.3s' },
    { x: '8rem', y: '3.4rem', r: '-240deg', d: '-0.6s' },
    { x: '-2.5rem', y: '-7rem', r: '300deg', d: '-3.1s' },
    { x: '3.6rem', y: '6.4rem', r: '-90deg', d: '-1.8s' },
    { x: '-5rem', y: '6rem', r: '180deg', d: '-2.7s' },
  ];

  private readonly content = inject(ContentService);
  private readonly releases = inject(ReleasesService);

  /** The newest Studio release, for the line under the Download button. */
  readonly studio = computed(() => {
    const l = this.releases.loaded();
    return l.state === 'ready' ? l.data.studio : null;
  });

  /** "Windows, macOS and Linux", from the platforms the release really carries. */
  readonly platforms = computed(() => {
    const names: Record<string, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux' };
    const order = ['windows', 'macos', 'linux'];
    const have = new Set((this.studio()?.installers ?? []).map((i) => i.platform));
    const list = order.filter((p) => have.has(p as never)).map((p) => names[p]);
    if (list.length <= 1) return list[0] ?? 'your computer';
    return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
  });

  readonly indexFailed = this.content.indexFailed;

  /** The moving line under the hero. Short, true, and readable in any order. */
  readonly ticker: readonly string[] = [
    'chat on Matrix',
    'your own fediverse server',
    'a forum and a wiki',
    'live video, as yourself or as your avatar',
    'games to play together',
    'one sign-in for all of it',
    'runs on Raspberry Pi 5 and x86_64 computers',
    'secrets travel on a USB stick, never in the image',
    'no account with us, ever',
  ];

  /** The four things a person does, for the diagram. The computers do the rest. */
  readonly journey: readonly { title: string; text: string; where: string; icon: IconName; accent: string }[] = [
    {
      title: 'Install the Studio',
      text: 'A desktop app with a step-by-step wizard. It shows you every choice and the exact command it will run.',
      where: 'on your computer',
      icon: 'monitor',
      accent: '#fcf434',
    },
    {
      title: 'Build an image for each computer',
      text: 'Pick your domain and which machine does what. The Studio builds one operating system image per machine.',
      where: 'hours, the first time',
      icon: 'layers',
      accent: '#d0b4f5',
    },
    {
      title: 'Make a KEYS stick for each',
      text: 'Passwords, certificates and settings go on a USB stick labelled KEYS, one per machine, so the image itself holds no secrets.',
      where: 'one USB stick each',
      icon: 'usb',
      accent: '#bde0fe',
    },
    {
      title: 'Plug in and switch on',
      text: 'Write each image to its SD card or disk, put its stick in, and power it up. No keyboard or screen needed.',
      where: 'on each machine',
      icon: 'power',
      accent: '#caffbf',
    },
  ];

  readonly yours: readonly { file: string; title: string; lines: readonly string[] }[] = [
    {
      file: 'hardware.txt',
      title: 'Your machines',
      lines: [
        'Three Raspberry Pi 5 boards and one PC, or a single PC under a desk.',
        'The Studio builds the images. You keep the cards and the sticks.',
      ],
    },
    {
      file: 'people.txt',
      title: 'Your people',
      lines: [
        'Accounts live on your mesh, in a sign-in service you run.',
        'You decide who can join, and you set the rules.',
      ],
    },
    {
      file: 'exit.txt',
      title: 'Your way out',
      lines: [
        'MIT licensed, so you can copy, change and keep it.',
        'There is no HugMesh account that could be closed on you.',
      ],
    },
  ];

  readonly underTheHood: readonly { title: string; text: string }[] = [
    {
      title: 'The computers',
      text: 'Each machine runs a hardened Gentoo Linux image built for its job. At first start it reads its KEYS stick, joins a private network (headscale) and then a Kubernetes cluster.',
    },
    {
      title: 'Installing the services',
      text: 'The cluster configuration travels inside the image. ArgoCD reads it and installs every service, then keeps the cluster matching it.',
    },
    {
      title: 'Signing in',
      text: 'Casdoor, running on your cluster, is the one sign-in for every service. The browser only ever holds a session cookie, never a token a script could steal.',
    },
    {
      title: 'The web pages',
      text: 'One page frame loads each service as its own small app. A service you have not installed is simply greyed out. Every request goes through a gateway that checks what the person is allowed to do.',
    },
  ];

  // ── the services ──────────────────────────────────────────────────────────
  readonly services: readonly MeshService[] = [
    {
      name: 'Chat',
      icon: 'message-circle',
      blurb: 'Group and direct chat on Matrix, which can talk to the wider Matrix network.',
      accent: '#ffc8dd',
      route: '/reference/matrix-ui',
      shot: 'assets/img/captures/card-chat.jpg',
      shotAlt: 'Two people talking in a Matrix room',
    },
    {
      name: 'Fediverse',
      icon: 'globe',
      blurb: 'Your own fediverse server (Akkoma). Follow and be followed across Mastodon and friends.',
      accent: '#bde0fe',
      route: '/reference/mastodon-ui',
      shot: 'assets/img/captures/card-fedi.jpg',
      shotAlt: 'An Akkoma home timeline with a compose box and a published post',
    },
    {
      name: 'Wiki',
      icon: 'book-open',
      blurb: 'A shared wiki that keeps every version of every page.',
      accent: '#caffbf',
      route: '/reference/wiki-ui',
      shot: 'assets/img/captures/card-wiki.jpg',
      shotAlt: 'A wiki page — First boot: what the KEYS stick does — open in the wiki, with Edit and Publish',
    },
    {
      name: 'Forum',
      icon: 'messages-square',
      blurb: 'Threaded discussion, for the long conversations chat is not good at.',
      accent: '#d0b4f5',
      route: '/reference/forum-ui',
      shot: 'assets/img/captures/card-forum.jpg',
      shotAlt: 'A forum thread — First boot on a Pi 5 — with three replies and the reply box',
    },
    {
      name: 'Video',
      icon: 'video',
      blurb: 'Stream live with Owncast, on camera or as your own 2D avatar.',
      accent: '#ffd6a5',
      route: '/reference/tube-ui',
      shot: 'assets/img/captures/card-video.jpg',
      shotAlt: 'A live Owncast stream — carol, live as her 2D avatar, the mic driving its mouth — with chat, and the Avatar cam console inset showing the avatar on a green screen with its mouth open',
    },
    {
      name: 'Games',
      icon: 'gamepad-2',
      blurb: 'Chess, browser games, and a studio for making your own to play together.',
      accent: '#fdffb6',
      route: '/games',
      shot: 'assets/img/captures/card-games.jpg',
      shotAlt: 'A chess game in progress — the Ruy Lopez on the board, Black to move',
    },
  ];

  /** The source-repository grid carried over from the original static landing page.
   *  The org is `hugmesh` — the old page linked `github.com/hugmesh-net`, which is
   *  not a GitHub account at all, so every one of those links 404'd. */
  readonly repos = [
    { name: 'hugmesh-generator', blurb: 'The Studio, the image builds and the cluster configuration. Start here.' },
    { name: 'hugmesh-gateway', blurb: 'The gateway that checks every request' },
    { name: 'hugmesh-commons', blurb: 'The shared sign-in and permissions code the services use' },
    { name: 'hugmesh-admin-bff-api', blurb: 'The admin console\'s server' },
    { name: 'hugmesh-user-bff-api', blurb: 'Profiles and preferences' },
    { name: 'hugmesh-matrix-ui', blurb: 'Matrix chat remote' },
    { name: 'hugmesh-mastodon-ui', blurb: 'Fediverse remote (Akkoma)' },
    { name: 'hugmesh-games', blurb: 'The games portal, multiplayer, and the RPG and visual novel makers' },
  ];

  private readonly index = toSignal(this.content.index());

  /** The four header clusters, each with its tabs, for "Browse the documentation". */
  readonly clusters = CLUSTERS.map((c) => ({ ...c, sections: SECTIONS.filter((s) => s.cluster === c.id) }));

  /** Get started's main group, in order: the curated path from the download to a
   *  mesh you can sign in to. */
  readonly firstSteps = computed(() => {
    const index = this.index();
    const main = resolveGroups(
      index?.sections.find((s) => s.id === 'tutorials'),
      navMap(index),
    ).find((g) => g.id === 'main');
    return main?.docs ?? [];
  });
}
