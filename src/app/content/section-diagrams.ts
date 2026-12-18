import { Diagram } from '../shared/diagram.component';

/**
 * The picture at the top of each section: what the section covers, broken into
 * its parts, with every word it uses explained in one plain line. Each box links
 * to the page that goes deeper.
 *
 * Every route here must be a published page; content/section-diagrams.spec.ts
 * checks them against docs.manifest.json.
 */
export const SECTION_DIAGRAMS: Readonly<Record<string, Diagram>> = {
  overview: {
    file: 'what-is-a-mesh.drw',
    title: 'A mesh, from the top: you build it once, then your people use it.',
    rows: [
      {
        title: 'You build it',
        join: 'then',
        accent: '#fcf434',
        nodes: [
          { icon: 'monitor', label: 'The Studio', note: 'A desktop app that walks you through every choice.', route: '/studio' },
          { icon: 'layers', label: 'Images', note: 'A ready-made operating system for each machine.', route: '/reference/build-matrix' },
          { icon: 'usb', label: 'KEYS sticks', note: 'A USB stick per machine with its passwords and settings.', route: '/operations/keys-usb' },
        ],
      },
      {
        title: 'The machines set themselves up',
        join: 'then',
        accent: '#d0b4f5',
        nodes: [
          { icon: 'server', label: 'Machines', note: 'Raspberry Pi 5 boards and PCs, or a single PC.', route: '/devices' },
          { icon: 'network', label: 'Private network', note: 'The machines find each other over an encrypted network only they can join.' },
          { icon: 'boxes', label: 'Cluster', note: 'The machines pool their power and share the work between them.', route: '/architecture/cluster-architecture' },
        ],
      },
      {
        title: 'Your people use it',
        join: 'and',
        accent: '#bde0fe',
        nodes: [
          { icon: 'key-round', label: 'One sign-in', note: 'One account opens every service.', route: '/operations/identity-providers' },
          { icon: 'message-circle', label: 'Chat', route: '/reference/matrix-ui' },
          { icon: 'globe', label: 'Fediverse', route: '/reference/mastodon-ui' },
          { icon: 'messages-square', label: 'Forum', route: '/reference/forum-ui' },
          { icon: 'book-open', label: 'Wiki', route: '/reference/wiki-ui' },
          { icon: 'video', label: 'Video', route: '/reference/tube-ui' },
          { icon: 'gamepad-2', label: 'Games', route: '/games' },
        ],
      },
    ],
  },

  tutorials: {
    file: 'the-path.drw',
    title: 'The path to your own mesh. Each step has its own page and ends with a check that it worked.',
    rows: [
      {
        title: 'On your computer',
        join: 'then',
        accent: '#fcf434',
        nodes: [
          { icon: 'download', label: '1. Install the Studio', note: 'Windows, macOS or Linux.', route: '/downloads' },
          { icon: 'laptop', label: '2. Try it on one computer', note: 'Optional. Every service in Docker, nothing to flash.', route: '/tutorials/local-docker-stack' },
          { icon: 'hammer', label: '3. Build your images', note: 'One per machine. The Studio shows the command first.', route: '/tutorials/start-here' },
          { icon: 'usb', label: '4. Write the KEYS sticks', note: 'One per machine. Secrets go here, not in the image.', route: '/operations/keys-usb' },
        ],
      },
      {
        title: 'On your machines',
        join: 'then',
        accent: '#d0b4f5',
        nodes: [
          { icon: 'hard-drive', label: '5. Flash and boot', note: 'Write each image to its card or disk and switch on.', route: '/tutorials/run-a-mesh' },
          { icon: 'boxes', label: '6. The cluster comes up', note: 'The first machine creates it and installs the services.', route: '/operations/gitops-payload' },
          { icon: 'plus', label: '7. Add the other machines', note: 'Each joins with the code on its own stick.', route: '/tutorials/start-here' },
          { icon: 'globe', label: '8. Go live', note: 'Keep it at home, or open it to the internet.', route: '/tutorials/serve-your-mesh' },
        ],
      },
    ],
  },

  studio: {
    file: 'studio.drw',
    title: 'How the Studio turns your choices into a mesh.',
    rows: [
      {
        title: 'Building',
        join: 'then',
        accent: '#fcf434',
        nodes: [
          { icon: 'house', label: 'Welcome', note: 'Points the Studio at the build scripts, once.', route: '/studio/installers' },
          { icon: 'layout-grid', label: 'Pick a card', note: 'What to build: a mesh, one node, a desktop, a local stack…', route: '/studio/walkthrough' },
          { icon: 'list-checks', label: 'The wizard', note: 'Your domain, your users, and which machine does what.', route: '/studio/walkthrough' },
          { icon: 'terminal', label: 'Review', note: 'The exact command, shown before anything runs.', route: '/studio/walkthrough' },
          { icon: 'hammer', label: 'Build', note: 'Live output. Cancel stops the whole build.' },
        ],
      },
      {
        title: 'Then, either',
        join: 'or',
        accent: '#d0b4f5',
        nodes: [
          { icon: 'hard-drive', label: 'Flash', note: 'Write an image to an attached card or disk.', route: '/tutorials/run-a-mesh' },
          { icon: 'monitor-play', label: 'Emulate', note: 'Boot the images as virtual machines on this computer.', route: '/studio/overview' },
          { icon: 'server', label: 'Run locally', note: 'Every service in Docker, from the system tray.', route: '/tutorials/local-docker-stack' },
        ],
      },
    ],
    caption: 'From the tray you can also set how much CPU, memory and GPU a build may use.',
  },

  operations: {
    file: 'run-a-mesh.drw',
    title: 'Running a mesh comes down to four questions. Each row answers one.',
    between: 'none',
    rows: [
      {
        title: 'Who can get in?',
        join: 'and',
        accent: '#fcf434',
        nodes: [
          { icon: 'key-round', label: 'Sign-in', note: 'Accounts and how people log in.', route: '/operations/identity-providers' },
          { icon: 'building-2', label: 'Per-community sign-in', note: 'Each domain can have its own.', route: '/operations/per-domain-idp' },
          { icon: 'shield', label: 'Admin consoles', note: 'Where admins and moderators work.', route: '/operations/admin-consoles' },
        ],
      },
      {
        title: 'How do people reach it?',
        join: 'or',
        accent: '#bde0fe',
        nodes: [
          { icon: 'house', label: 'At home only', note: 'Your local network, nothing more.', route: '/tutorials/serve-your-mesh' },
          { icon: 'eye-off', label: 'Tor', note: 'An onion address, no open ports.', route: '/operations/tor-hidden-service' },
          { icon: 'cable', label: 'Name or tunnel', note: 'A web address, through the go-live wizard.', route: '/operations/go-live-wizard' },
        ],
      },
      {
        title: 'What runs on it?',
        join: 'and',
        accent: '#d0b4f5',
        nodes: [
          { icon: 'toggle-right', label: 'Optional services', note: 'Turn video, games and others on or off.', route: '/operations/optional-services' },
          { icon: 'git-branch', label: 'What the cluster installs', note: 'The configuration that lists every service.', route: '/operations/gitops-payload' },
          { icon: 'gauge', label: 'Resource limits', note: 'Keep your computer usable while it builds.', route: '/operations/resource-limits' },
        ],
      },
      {
        title: 'How is it kept safe?',
        join: 'and',
        accent: '#caffbf',
        nodes: [
          { icon: 'usb', label: 'The KEYS stick', note: 'What each stick holds, and why.', route: '/operations/keys-usb' },
          { icon: 'archive', label: 'Backups', note: 'Save and restore the data.', route: '/operations/backup-recovery-worker' },
          { icon: 'cloud-upload', label: 'Cloud backups', note: 'An encrypted copy somewhere else.', route: '/operations/cloud-backups' },
        ],
      },
    ],
  },

  troubleshooting: {
    file: 'fix-it.drw',
    title: 'How to use this section: start from what you see, not from what you think is wrong.',
    rows: [
      {
        join: 'then',
        accent: '#ffc8dd',
        nodes: [
          { icon: 'circle-alert', label: 'Copy the error', note: 'The exact text from the build log.' },
          { icon: 'search', label: 'Find it here', note: 'Search the page for a few words of it.', route: '/troubleshooting/build-failures' },
          { icon: 'bug', label: 'Read the cause', note: 'Why it happens, in plain words.' },
          { icon: 'wrench', label: 'Apply the fix', note: 'Usually one setting or one command.' },
          { icon: 'circle-check', label: 'Check it worked', note: 'Each fix says what success looks like.' },
        ],
      },
    ],
  },

  devices: {
    file: 'devices.drw',
    title: 'Two kinds of device: the machines that run the mesh, and the devices your people use to join it.',
    between: 'none',
    rows: [
      {
        title: 'Machines that run the mesh',
        join: 'and',
        accent: '#d0b4f5',
        nodes: [
          { icon: 'cpu', label: 'Raspberry Pi 5', note: 'The usual choice. Three of them make a small mesh.', route: '/reference/build-matrix' },
          { icon: 'server', label: 'An x86_64 PC', note: 'Any ordinary PC. One can run everything.', route: '/reference/build-matrix' },
          { icon: 'microchip', label: 'Jetson, Orange Pi', note: 'Experimental: built, not yet tried on real boards.', route: '/devices/jetson-orin' },
        ],
      },
      {
        title: 'Devices that join it',
        join: 'and',
        accent: '#bde0fe',
        nodes: [
          { icon: 'laptop', label: 'Laptops and desktops', note: 'A mesh desktop image.', route: '/devices/client-images' },
          { icon: 'container', label: 'A computer with Docker', note: 'Join without reinstalling.', route: '/operations/docker-mesh-node' },
          { icon: 'smartphone', label: 'Phones and headsets', note: 'Enrolled with device management.', route: '/devices/mobile-device-management' },
        ],
      },
    ],
  },

  security: {
    file: 'security.drw',
    title: 'The layers that protect your people, from the machine outwards.',
    between: 'none',
    rows: [
      {
        title: 'On the machines',
        join: 'and',
        accent: '#caffbf',
        nodes: [
          { icon: 'lock', label: 'No secrets in images', note: 'They arrive on the KEYS stick instead.', route: '/operations/keys-usb' },
          { icon: 'shield', label: 'Locked-down Linux', note: 'SELinux, key-only SSH, no root login.', route: '/security/security-model' },
          { icon: 'database', label: 'Encrypted data', note: 'Disks and databases, encrypted at rest.', route: '/security/encryption-at-rest' },
        ],
      },
      {
        title: 'Between the machines',
        join: 'and',
        accent: '#bde0fe',
        nodes: [
          { icon: 'network', label: 'Private network', note: 'Machines talk over an encrypted network.' },
          { icon: 'badge-check', label: 'Certificates', note: 'Each service proves who it is.', route: '/security/cert-chain-hierarchy' },
        ],
      },
      {
        title: 'For your people',
        join: 'and',
        accent: '#fcf434',
        nodes: [
          { icon: 'shield-check', label: 'Every request checked', note: 'A gateway checks what each person may do.', route: '/architecture/route-access-control' },
          { icon: 'cookie', label: 'Only a cookie', note: 'The browser never holds a token a script could steal.', route: '/security/security-model' },
          { icon: 'key-round', label: 'Two-step sign-in', note: 'A second factor for accounts.', route: '/security/mfa-rollout' },
        ],
      },
      {
        title: 'Found a problem?',
        join: 'none',
        accent: '#ffc8dd',
        nodes: [
          { icon: 'mail', label: 'Report it privately', note: 'How to tell us, and what happens next.', route: '/security/reporting-a-vulnerability' },
        ],
      },
    ],
  },

  architecture: {
    file: 'a-request.drw',
    title: 'What happens when someone opens a page, step by step.',
    rows: [
      {
        title: 'One request, start to finish',
        join: 'then',
        accent: '#bde0fe',
        nodes: [
          { icon: 'globe', label: 'Browser', note: 'Sends the request with a session cookie.' },
          { icon: 'shield-check', label: 'Gateway', note: 'Checks who you are and what you may do.', route: '/architecture/gateway' },
          { icon: 'panels-top-left', label: 'Host shell', note: 'One page frame that loads each service’s screens.', route: '/architecture/host-shell' },
          { icon: 'server', label: 'Service API (BFF)', note: 'The server behind one screen; it holds your token.', route: '/architecture/remote-fragment' },
          { icon: 'database', label: 'Data', note: 'Each service keeps its own database.' },
        ],
      },
      {
        title: 'Around it',
        join: 'and',
        accent: '#d0b4f5',
        nodes: [
          { icon: 'key-round', label: 'Sign-in (Casdoor)', note: 'Runs on your cluster; checks passwords.', route: '/operations/identity-providers' },
          { icon: 'git-branch', label: 'ArgoCD', note: 'Installs every service and keeps it as configured.', route: '/operations/gitops-payload' },
          { icon: 'boxes', label: 'The cluster', note: 'Kubernetes, spread over your machines.', route: '/architecture/cluster-architecture' },
        ],
      },
    ],
  },

  reference: {
    file: 'reference.drw',
    title: 'Look things up. Three kinds of page live here.',
    between: 'none',
    rows: [
      {
        join: 'and',
        accent: '#bde0fe',
        nodes: [
          { icon: 'file-text', label: 'A page per service', note: 'What each screen and API does, and how to run it.', route: '/reference/user-ui' },
          { icon: 'table', label: 'The build matrix', note: 'Every machine role and every board you can build for.', route: '/reference/build-matrix' },
          { icon: 'scale', label: 'Licences', note: 'The third-party software inside, and its terms.', route: '/reference/third-party-licences' },
        ],
      },
    ],
  },

  games: {
    file: 'games.drw',
    title: 'The games side of a mesh: who does what, and where to read about it.',
    between: 'none',
    rows: [
      {
        title: 'Players',
        join: 'then',
        accent: '#fdffb6',
        nodes: [
          { icon: 'gamepad-2', label: 'The portal', note: 'Find a game and play in the browser.', route: '/games/overview-games' },
          { icon: 'users', label: 'Play together', note: 'Create or join a session.', route: '/games/create-or-join-a-session' },
          { icon: 'smile', label: 'Your character', note: 'Make one, export it, reuse it.', route: '/games/export-and-reuse-a-character' },
        ],
      },
      {
        title: 'Makers',
        join: 'and',
        accent: '#ffc8dd',
        nodes: [
          { icon: 'swords', label: 'RPG and visual novel makers', note: 'Build a game without code.', route: '/games/018-rpg-and-vn-makers' },
          { icon: 'rocket', label: 'Publish', note: 'Upload a game, roll back a bad version.', route: '/games/upload-and-roll-back' },
        ],
      },
      {
        title: 'Running it',
        join: 'and',
        accent: '#d0b4f5',
        nodes: [
          { icon: 'shield', label: 'Moderators', note: 'Kick or ban, keep sessions kind.', route: '/games/moderator' },
          { icon: 'wrench', label: 'Admins', note: 'Settings and the day-to-day.', route: '/games/administration' },
          { icon: 'scroll-text', label: 'Design decisions', note: 'Why it is built the way it is (numbered pages).', route: '/games/001-native-federation' },
        ],
      },
    ],
  },

  'developer-guide': {
    file: 'dev.drw',
    title: 'Adding to HugMesh, in the order you would do it.',
    rows: [
      {
        join: 'then',
        accent: '#caffbf',
        nodes: [
          { icon: 'blocks', label: 'Start from a template', note: 'A new service with the usual parts in place.', route: '/developer-guide/scaffold-archetypes' },
          { icon: 'library', label: 'Use the shared code', note: 'Sign-in and permissions, already written.', route: '/developer-guide/shared-auth-core' },
          { icon: 'languages', label: 'Translate it', note: 'Every screen in every language.', route: '/developer-guide/translation-catalogs' },
          { icon: 'flask-conical', label: 'Test it', note: 'Unit, browser and whole-machine tests.', route: '/developer-guide/end-to-end-tests' },
          { icon: 'rocket', label: 'Add it to the mesh', note: 'Wire it into the cluster and the menus.', route: '/developer-guide/expanding-the-mesh' },
        ],
      },
    ],
  },
};
