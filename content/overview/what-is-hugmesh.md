---
title: "What HugMesh is"
section: "overview"
slug: "what-is-hugmesh"
summary: "What you get, who it is for, the three ways to run it, and which parts are still being built."
---

HugMesh lets a community run its own online services on computers the community owns.
You build it, you host it, and you hold the keys. There is no HugMesh account to sign up
for, and nothing depends on a cloud service run by someone else. If you stopped hearing
from the HugMesh project tomorrow, your mesh would keep running.

We call one of these setups a **mesh**: a few machines working together to give a group
of people their own chat, social network, forum, wiki, video and games.

## What your people get

```mermaid
flowchart LR
  signin["🛡️ One sign-in<br/>one account and password<br/>for everything below"] -->|"opens"| chat["💬 Chat<br/>group and private<br/>messages (Matrix)"]
  signin -->|"opens"| fedi["💬 Fediverse server<br/>posts that reach Mastodon<br/>and friends (Akkoma)"]
  signin -->|"opens"| forum["💬 Forum<br/>long-form threads"]
  signin -->|"opens"| wiki["🧩 Wiki<br/>pages you write together"]
  signin -. "optional" .-> video["🧩 Video<br/>uploads and live streams"]
  signin -. "optional" .-> games["🧩 Games<br/>played in the browser"]
```

- **Chat**, on Matrix. Matrix is an open chat network, so your members can also talk to
  people on other Matrix servers if you allow it.
- **A fediverse server.** The fediverse is the network of independent social sites that
  Mastodon belongs to. Your server runs Akkoma, which speaks the same language as
  Mastodon, so your members can follow and be followed by people anywhere on it.
- **A forum** for long, threaded conversations, and **a wiki** that keeps every version
  of every page.
- **Video**: live streaming with Owncast, either on camera or as your own animated 2D
  avatar.
- **Games**: a browser game portal with multiplayer sessions, plus makers for
  role-playing games and visual novels.
- **One sign-in for all of it.** A member signs in once and every service knows them.
  The sign-in service, Casdoor, runs on your own machines.

Chat, the fediverse server and the forum are switched on from the start. Video and games
are off until you switch them on. If you leave a service out, nothing else breaks: its
entry in the menu is simply greyed out.

Behind the scenes there is an admin console for running the mesh and a moderator console
for keeping it kind. One mesh can also host several communities, each under its own web
address with its own members and rules.

## Who it is for

- **Communities that want their conversations on their own machines**, instead of on a
  platform that can change its rules, sell their data or shut down.
- **Small groups with a few spare computers.** The usual setup is three Raspberry Pi 5
  boards and one PC, but a single PC can run everything.
- **Developers** who want a self-hosted platform they can extend. Each service is its
  own project, with its own build and its own releases.

## Three ways to run it

```mermaid
flowchart LR
  start{"❓ Where are<br/>you starting?"} --> look["👀 I just want to look<br/>no machines needed"]
  start --> build["🖥️ I want my own mesh<br/>for my community"]
  start --> join["👥 Someone I know<br/>runs one"]
  look --> one["🐳 Run it all on<br/>one computer, in<br/>Docker, as a try"]
  build --> studio["📦 Build images<br/>and set up<br/>machines"]
  join --> client["💻 Join from a<br/>laptop, desktop<br/>or phone"]
```

1. **Try it on one computer.** Every service runs in Docker on one x86_64 PC. You do not
   build any images or write any cards. Follow
   [Run the whole stack on one computer](/tutorials/local-docker-stack).
2. **Build a mesh on your own machines.** The Studio, a desktop app, builds a ready-made
   operating system image for each machine. When a machine first starts, it reads its
   settings and keys from its own USB stick and joins the others by itself. Follow
   [Your first mesh, step by step](/tutorials/start-here).
3. **Join a mesh someone else runs.** Laptops, desktops and Docker computers join as
   clients, and phones are set up with device management. See
   [Devices and images](/devices).

[Download the Studio](/downloads) to start.

## What it is made of

Everything in HugMesh is open source and runs on your own machines:

| Part | What it does |
|---|---|
| Gentoo Linux | The operating system on each machine, built for its job and locked down. |
| Kubernetes | Makes the machines work as one cluster and keeps the services running. |
| headscale | Runs the private, encrypted network between your machines. |
| Vault | Keeps passwords and keys safe inside the cluster. |
| Casdoor | The sign-in service, one account for everything. |
| Spring and Angular | What the services and their web pages are written with. |

Logging in to a machine over SSH needs a key, not a password, and no image ever contains
a secret: secrets arrive on the KEYS stick at first start.
[How it works](/overview/how-it-works) follows a mesh through every stage, with a picture
for each.

## What is still being built

HugMesh works today, and some of it is not finished. Where something is unfinished, the
page about it says so:

- **Boards other than the Raspberry Pi 5.** Images for NVIDIA Jetson and the Orange Pi
  boards build, but nobody has started one on real hardware yet. See
  [Devices and images](/devices).
- **Publishing to a cloud provider.** Sending an image to AWS, Azure or OpenShift has not
  yet been tried end to end with a real account. See
  [Deploy an image to a cloud provider](/operations/cloud-deploy).
- **Different services for different communities.** The Studio records which services
  each community wants, but the cluster does not yet act on a different choice per
  community. See [Choose which services run](/operations/optional-services).
- **The Meshtastic dashboard** for low-power radio devices is built, but the page frame
  does not load it yet. See [Meshtastic device dashboard](/reference/user-mesh-ui).

HugMesh is MIT licensed, which means you may use, copy, change and share it freely. The
source is at [github.com/hugmesh](https://github.com/hugmesh).
