---
title: "How it works"
section: "overview"
slug: "how-it-works"
summary: "Follow one mesh from a build on your computer to people signing in, with a picture for each stage and every new word explained."
---

This page follows one mesh from start to finish: from the moment you build it on your
own computer to the moment your people sign in. You do not need to know Linux,
Kubernetes or networking to follow it. Each stage has a picture, and each new word is
explained the first time it appears. There is a list of all of them at the end.

Here is the whole journey on one screen. The rest of the page walks through it a box at
a time.

```mermaid
flowchart TB
  subgraph you["1 · On your own computer: you prepare"]
    direction TB
    studio["🧰 The Studio<br/>the app you install;<br/>it does the building"] -->|"builds"| images["📦 An image per machine<br/>a ready-made disk:<br/>system + services"]
    studio -->|"writes"| keys["🔌 A KEYS stick per machine<br/>that machine's passwords,<br/>certificates and settings"]
  end
  subgraph machines["2 · On your machines: they set themselves up"]
    direction TB
    boot["⚡ First start<br/>the machine reads its stick"] -->|"then"| net["🔗 Private network<br/>the machines find each other,<br/>encrypted, off the internet"]
    net -->|"then"| cluster["☸️ The cluster<br/>the machines team up<br/>and share the work"]
    cluster -->|"then"| services["🧩 Services installed<br/>chat, forum, wiki…<br/>started by themselves"]
  end
  subgraph people["3 · For your people: they come in"]
    direction TB
    gate["🚪 The gateway<br/>the one front door,<br/>checks who you are"] -->|"lets members into"| apps["💬 The apps<br/>chat · fediverse · forum<br/>wiki · video · games"]
  end
  you -->|"carry the disks<br/>and sticks over"| machines -->|"open to"| people
```

## Stage 1: you build an image for each machine

An **image** is a complete, ready-to-run operating system packed into one file. You
write it onto a machine's SD card or disk, the way you would put an installer on a USB
stick, and the machine starts from it.

HugMesh does not use one image for everything. Each machine has a **role**, which is
the job it does in the mesh, and each role gets its own image with only what that job
needs. A small mesh uses three roles:

```mermaid
flowchart LR
  studio["🧰 The Studio<br/>builds one disk image<br/>for each role"]
  studio --> pki["🖥️ pki machine<br/>the control centre:<br/>sign-in, the database,<br/>the private network"]
  studio --> backend["🖥️ backend machine<br/>runs chat, fediverse,<br/>forum, wiki and<br/>keeps their data"]
  studio --> frontend["🖥️ frontend machine<br/>serves the web pages<br/>browsers load"]
  studio -. "optional" .-> gpu["🖥️ GPU machine<br/>a graphics card for<br/>video, games and AI"]
  studio -. "or instead" .-> omnibus["🖥️ omnibus machine<br/>every role on one PC"]
```

The machines are Raspberry Pi 5 boards or ordinary x86_64 PCs, the kind with an Intel or
AMD processor. The [build matrix](/reference/build-matrix) lists every role and every
board you can build for.

You build the images with **the Studio**, a desktop app that asks you about your mesh
one screen at a time and then runs the build for you. Before it starts, it shows you the
exact command it is about to run, so nothing happens behind your back.

## Stage 2: you put each machine's secrets on a USB stick

An image carries no passwords and no keys. That is on purpose: it means you can build
one image and use it on several machines, share it, or keep it on a backup drive without
leaking anything.

The secrets travel separately, on a **KEYS stick**: a USB stick formatted as FAT32 and
labelled `KEYS`. Each machine gets its own.

```mermaid
flowchart TB
  subgraph stick["🔌 What is on one KEYS stick (one per machine)"]
    direction LR
    users["👤 Who may log in<br/>user accounts<br/>and SSH keys"]
    certs["🔑 Its ID card<br/>certificates that prove<br/>this machine is yours"]
    netkey["🔑 Its network key<br/>lets it join the<br/>private network"]
    join["🔑 Its join code<br/>lets it join<br/>the cluster"]
    settings["⚙️ Its name and job<br/>hostname and role<br/>(provision.json)"]
  end
  stick -->|"read once, at"| machine["⚡ That machine's first start<br/>it sets itself up from these"]
```

[The KEYS stick](/operations/keys-usb) lists everything a stick can hold, and the
[step-by-step guide](/tutorials/start-here#4-write-the-keys-sticks) shows how to write one.

## Stage 3: each machine sets itself up the first time it starts

You put the image on the machine, plug its KEYS stick in, and switch it on. You do not
need a keyboard or a screen. On its first start the machine does three things by itself:

```mermaid
sequenceDiagram
  participant M as 🖥️ A machine
  participant K as 🔌 KEYS stick
  participant N as 🔗 Network
  participant C as ☸️ Cluster
  M->>K: First start: read<br/>users, keys,<br/>certificates
  K-->>M: All this one<br/>machine needs
  M->>N: Join, showing<br/>the network key
  N-->>M: Joined: it can<br/>reach the others
  M->>C: Create the cluster<br/>(the first) or<br/>join it (the rest)
  C-->>M: Ready to<br/>run services
```

Two new words in that picture:

- The **private network** is an encrypted network that only your machines can join.
  They use it to talk to each other, wherever they are. HugMesh runs its own control
  server for it, called **headscale**, so no outside company is involved.
- The **cluster** is what your machines become once they work together. They pool their
  processors and memory, and a program called **Kubernetes** decides which machine runs
  which service and restarts anything that stops. The `pki` machine creates the cluster
  and the others join it.

A machine started without its stick still boots and gives you a console login, so a
missing stick never locks you out.

## Stage 4: the cluster installs every service

The image also carries a list of every service the mesh should run, and how each one is
set up. Once the cluster exists, a program called **ArgoCD** reads that list and
installs everything on it. After that it keeps watching: if a service drifts from the
list, ArgoCD puts it back. Keeping a system in step with a written-down list like this is
called **GitOps**.

```mermaid
flowchart TB
  list["📜 The service list<br/>a file inside the image<br/>naming every service"] -->|"read by"| argo["🪄 ArgoCD<br/>installs each one, then<br/>keeps them matching the list"]
  argo --> s1["💬 Chat<br/>(Matrix)"]
  argo --> s2["💬 Fediverse<br/>(Akkoma)"]
  argo --> s3["💬 Forum<br/>and wiki"]
  argo --> s4["🛡️ Sign-in<br/>one account"]
```

[What the cluster deploys](/operations/gitops-payload) describes that list, and
[Choose which services run](/operations/optional-services) shows how to switch services
on and off.

## Stage 5: your people sign in once

Your people sign in on your mesh, with a sign-in service called **Casdoor** that runs on
your own cluster. After they sign in once, every service knows who they are.

Every request they make passes through a **gateway** first. The gateway is the mesh's
front door: it checks who is asking and what they are allowed to do before letting the
request through.

```mermaid
sequenceDiagram
  participant B as 💻 Browser
  participant G as 🚪 Gateway
  participant S as 🛡️ Sign-in
  participant A as 🧩 Chat server
  B->>G: Open the chat<br/>(one address)
  G->>S: Signed in?<br/>What may<br/>they do?
  S-->>G: Yes: a member,<br/>allowed in chat
  G->>A: Pass it on,<br/>with who<br/>they are
  A-->>B: The chat page,<br/>with their messages
```

Behind each service's screens sits its own small server, called a **BFF** (short for
"backend for frontend"). The BFF holds the person's sign-in token and talks to the
service for them. The browser only ever holds a **session cookie**, a random label that
means nothing outside your mesh, so a malicious script on a page has no token to steal.

## Stage 6: one page frame, many services

What your people see in their browser is one page frame, the
[host shell](/architecture/host-shell). It has the menu, the account button and the
background, and it loads each service's screens inside it as a separate small app.
Each of those apps is built and released on its own. If a service is not installed, its
entry in the menu is simply greyed out.

```mermaid
flowchart LR
  shell["🧩 The host shell<br/>the page frame that is<br/>always there: menu,<br/>account, background"]
  shell -->|"loads"| chat["💬 Chat screens"]
  shell -->|"loads"| fedi["💬 Fediverse screens"]
  shell -->|"loads"| forum["💬 Forum screens"]
  shell -->|"loads"| wiki["🧩 Wiki screens"]
  shell -. "only if installed" .-> video["🧩 Video screens<br/>greyed out otherwise"]
```

## Stage 7: you decide who can reach it

A new mesh is only reachable on your home or office network. When you are ready, the
go-live wizard opens it up in one of three ways. You can pick more than one.

```mermaid
flowchart LR
  mesh["🖥️ Your mesh<br/>who can reach it?<br/>pick one or more"] -->|"default"| local["🏠 Home network only<br/>only devices in your<br/>house can reach it"]
  mesh -->|"private"| tor["🧅 A Tor onion address<br/>reachable from anywhere<br/>with Tor; no open ports"]
  mesh -->|"public"| dns["📡 A web address<br/>a normal name anyone<br/>can type (dynamic DNS)"]
  mesh -->|"public"| tunnel["🔗 A tunnel<br/>public without opening<br/>ports on your router"]
```

[Go live with the wizard](/operations/go-live-wizard) walks through each choice, and
[Put your mesh online](/tutorials/serve-your-mesh) covers the whole path.

## Stage 8: your own devices join

Laptops, desktops and phones join the private network as **clients**. They can use the
mesh's services from anywhere, but they do not run any of the mesh themselves.

- Laptops and desktops use a [mesh desktop image](/devices/client-images).
- A computer that already runs Docker can [join with Docker](/operations/docker-mesh-node)
  without reinstalling anything.
- Phones and headsets are set up with
  [device management](/devices/mobile-device-management).

## Three ways to drive a build

The Studio is the friendliest way to build, but it is not the only one. All three ways
below run exactly the same build scripts underneath, so you can start with one and move
to another later.

| Way | Best for |
|---|---|
| The Studio, a desktop app | Your first builds. It explains each choice and shows the command. |
| The text menu (`make menu`) | Repeat builds, and building on a machine you reach over SSH. |
| `make` targets and the scripts | Automation, and anyone who prefers the command line. |

## Words on this page

| Word | What it means |
|---|---|
| Studio | The desktop app that builds your images and can run a test mesh on your computer. |
| generator | `hugmesh-generator`, the project that holds the build scripts. The Studio uses it for you. |
| image | A complete operating system in one file, written to a machine's card or disk. |
| role | The job a machine does in the mesh, such as `pki`, `backend` or `frontend`. |
| KEYS stick | The USB stick that carries one machine's passwords, keys and settings. |
| private network | An encrypted network only your machines can join. |
| headscale | The control server for the private network. It runs on your mesh. |
| cluster | Your machines working together as one. |
| Kubernetes | The program that runs the cluster and decides which machine runs what. |
| ArgoCD | The program that installs every service and keeps it as listed. |
| GitOps | Keeping a system in step with a written-down list of what should run. |
| Casdoor | The sign-in service. One account works everywhere. |
| gateway | The front door every request passes through; it checks who may do what. |
| BFF | The small server behind one service's screens. It holds the person's token. |
| session cookie | A random label in the browser that stands for a signed-in person. |
| host shell | The page frame that loads every service's screens. |
| domain | One community on the mesh, with its own web address, members and roles. |
| go live | Making the mesh reachable from outside your own network. |

## Where to go next

- Ready to build? [Your first mesh, step by step](/tutorials/start-here) takes you from
  the download to a running mesh.
- Want to look first? [Run the whole stack on one computer](/tutorials/local-docker-stack)
  puts every service on one machine, with nothing to flash.
