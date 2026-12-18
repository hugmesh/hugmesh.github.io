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
  subgraph you["1 · On your computer"]
    direction TB
    studio["🧰 The Studio"] --> images["📦 An image<br/>for each machine"]
    studio --> keys["🔌 A KEYS stick<br/>for each machine"]
  end
  subgraph machines["2 · On your machines, by themselves"]
    direction TB
    boot["⚡ First start"] --> net["🔒 Private network"] --> cluster["☸️ Cluster"] --> services["🧩 Services<br/>installed"]
  end
  subgraph people["3 · For your people"]
    direction TB
    gate["🚪 Gateway"] --> apps["💬 Chat · fediverse · forum<br/>wiki · video · games"]
  end
  you --> machines --> people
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
  studio["🧰 The Studio builds<br/>one image per role"]
  studio --> pki["🖥️ pki<br/>sign-in, the database,<br/>the private network"]
  studio --> backend["🖥️ backend<br/>chat, fediverse, forum,<br/>wiki and their data"]
  studio --> frontend["🖥️ frontend<br/>the web pages"]
  studio -. optional .-> gpu["🖥️ GPU node<br/>video, games, AI"]
  studio -. or instead .-> omnibus["🖥️ omnibus<br/>everything on one PC"]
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
  subgraph stick["What is on one KEYS stick"]
    direction LR
    users["👤 Who can log in<br/>(user accounts, SSH keys)"]
    certs["🔑 How it proves who it is<br/>(certificates)"]
    netkey["🔑 How it joins the private network<br/>(a network key)"]
    join["🔑 How it joins the cluster<br/>(a join code)"]
    settings["⚙️ Its name and its role<br/>(provision.json)"]
  end
  stick --> machine["⚡ One machine, at first start"]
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
  participant N as 🔒 Private network
  participant C as ☸️ The cluster
  M->>K: Read users, keys,<br/>certificates, settings
  K-->>M: Everything this<br/>machine needs
  M->>N: Join with<br/>the network key
  N-->>M: Now it can reach<br/>the other machines
  M->>C: Create the cluster (first)<br/>or join it (the others)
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
  list["📦 The service list<br/>(in the image)"] --> argo["🤖 ArgoCD installs<br/>them and keeps<br/>them in step"]
  argo --> s1["💬 Chat"]
  argo --> s2["💬 Fediverse"]
  argo --> s3["💬 Forum and wiki"]
  argo --> s4["👤 Sign-in"]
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
  participant B as 💻 Your browser
  participant G as 🚪 Gateway
  participant S as 👤 Sign-in
  participant A as 🧩 Chat's server
  B->>G: Open the chat
  G->>S: Signed in?<br/>What may they do?
  S-->>G: Yes: a member
  G->>A: Pass the<br/>request on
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
  shell["🧩 Host shell<br/>(menu, account, background)"]
  shell --> chat["💬 Chat screens"]
  shell --> fedi["💬 Fediverse screens"]
  shell --> forum["💬 Forum screens"]
  shell --> wiki["📜 Wiki screens"]
  shell -.-> video["🧩 Video screens<br/>(greyed out if not installed)"]
```

## Stage 7: you decide who can reach it

A new mesh is only reachable on your home or office network. When you are ready, the
go-live wizard opens it up in one of three ways. You can pick more than one.

```mermaid
flowchart LR
  mesh["🖥️ Your mesh"] --> local["🔒 Home network only<br/>(the default)"]
  mesh --> tor["🧅 A Tor onion address<br/>(no open ports, private)"]
  mesh --> dns["📡 A web address<br/>(dynamic DNS)"]
  mesh --> tunnel["🔗 A tunnel<br/>(no ports opened on your router)"]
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
