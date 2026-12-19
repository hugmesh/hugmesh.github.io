---
title: "Your first mesh, step by step"
section: "tutorials"
slug: "start-here"
summary: "The whole path in order, from installing the Studio to your devices joining the mesh. Each step ends with a check."
---

This tutorial takes you from nothing to a mesh running on your own machines. We go in the
order you would really do it, and every step ends with a **Check** that tells you how to
know it worked before you move on.

You do not have to do it all at once. Here is the whole path, and how long each part
usually takes:

```mermaid
flowchart TB
  s1["🧰 1. Install the Studio<br/>the app that does the work"] -->|"then"| s2["🐳 2. Try it on one computer<br/>optional: a test mesh in Docker"]
  s2 -->|"then"| s3["📦 3. Build your images<br/>one disk per machine"]
  s3 -->|"then"| s4["🔌 4. Write the KEYS sticks<br/>one per machine"]
  s4 -->|"then"| s5["⚡ 5. Start the first machine<br/>pki, with its stick in"]
  s5 -->|"by itself"| s6["☸️ 6. The cluster comes up<br/>services install themselves"]
  s6 -->|"then"| s7["🖥️ 7. Add the other machines<br/>they join the cluster"]
  s7 -->|"then"| s8["🌐 8. Name it and go live<br/>your brand, your address"]
  s8 -->|"any time"| s9["🧩 9. Add more services<br/>video, games, AI…"]
  style s2 stroke-dasharray: 5 5
```

| You want to | Do | It usually takes |
|---|---|---|
| See every service on one computer | Steps 1 and 2 | An evening. The first build compiles about 28 container images. |
| Run a mesh on your own machines | Steps 1 to 8 | A weekend. |
| Add services to a running mesh | Step 9 | About an hour per service. |

If you would rather change how a service works than run a mesh, the
[Developer guide](/developer-guide) is a better place to start.

---

## 1. Install the Studio

The Studio is a desktop app. It asks you about your mesh one screen at a time, shows you
the exact command it is going to run, and then runs it. It can also run a test mesh on
your computer from the system tray.

[Download it](/downloads) for Windows, macOS or Linux. The Studio drives a set of build
scripts called `hugmesh-generator`, and the Downloads page tells you, for each file,
whether the scripts come inside it:

```mermaid
flowchart TB
  dl["📦 Your Studio download<br/>from the Downloads page"] -->|"check"| q{"❓ Does the Downloads page<br/>say 'Nothing to clone'?"}
  q -- yes --> bundled["✅ The scripts are inside.<br/>The Studio sets them up<br/>on its first start."]
  q -- no --> clone["⌨️ Copy the scripts once with git clone<br/>(the page gives you the line).<br/>The Studio asks where you put them."]
  bundled -->|"then"| ready["🧰 Ready to build<br/>open the Studio"]
  clone -->|"then"| ready
```

What the Studio can and cannot do from each kind of package:

| Task | Can it? |
|---|---|
| Build images, using Docker on the same computer | Yes, from every package |
| Generate each machine's keys | Yes, from every package |
| Write an image to a card or disk | On Linux, from the tarball or a checkout. Not from the Flatpak or the Windows installer. |
| Build natively, without Docker | Only on a Gentoo Linux computer. The Flatpak refuses. |
| Write a KEYS stick | With a script from a checkout (step 4) |

[Install the Studio](/studio/installers) covers each package in detail. Building is hard
work for a computer. If you want to keep using yours while it builds, set limits first:
open the tray menu and choose **Resource limits**
([Limit CPU, memory and GPU for builds](/operations/resource-limits)). A Docker build
already leaves one processor core free.

**Check:** the Studio opens on its Welcome screen, and **Start building** leads to the build
menu with ten cards.

---

## 2. Try it on one computer (optional)

Before you build anything for real machines, you can run every service on the computer
in front of you. This uses Docker, a tool that runs each service in its own sealed box
called a **container**. Nothing is flashed and nothing is installed system-wide.

```mermaid
flowchart TB
  you["👤 You"] -->|"click the Local Docker mesh card"| studio["🧰 The Studio"]
  studio -->|"first time only"| boot["🐳 Prepare<br/>downloads and builds<br/>the containers"]
  boot -->|"then"| up["🐳 Start every service<br/>each in its own container"]
  up -->|"then"| seed["🛡️ Set up sign-in<br/>and create test accounts"]
  seed -->|"then"| open["💻 Open localhost:8088<br/>in your browser and sign in"]
```

In the Studio, choose the **Local Docker mesh** card; it does all of this for you. If you
prefer a terminal, the same thing from inside the `hugmesh-generator` folder is:

```bash
make stack-m2-bootstrap   # first time only: builds the shared Java libraries into a local cache
make stack-up             # starts every service
make stack-seed SEED_COMPLETE_REGISTRATION=1   # creates sign-in, roles and test accounts
```

Then open <http://localhost:8088>.

Three things catch people out, and here is why:

- **The first command is needed on a fresh copy.** Four of the Java services need shared
  libraries while their containers build, and `stack-m2-bootstrap` builds those libraries
  first. Skip it and those four fail to build.
- **Starting is not the same as being ready to sign in.** `stack-up` starts the services,
  but it does not create the sign-in setup. `stack-seed` creates the sign-in app, the
  organisation, the roles and the test accounts. Without `SEED_COMPLETE_REGISTRATION=1`
  every service answers "403 Forbidden" and the `mesh-operator` account is never created.
  The Studio adds that setting for you.
- **The first build is slow, and that is normal.** It compiles about 28 container images.
  The Studio shows the output as it goes, and its **Cancel** button stops the whole build.

[Run the whole stack on one computer](/tutorials/local-docker-stack) has every detail and
the known problems.

There is a second way to try things later, called **mesh emulation**. It starts the
images from a finished build as virtual machines on your computer, each with a console,
SSH and saved disks. It needs images, so come back to it after step 3.

**Check:** you can sign in at `localhost:8088` as `mesh-operator`. The password is in the file
`.e2e-credentials` at the top of the `hugmesh-generator` folder.

---

## 3. Build your images

Now you build the real thing: an operating system image for each machine. In the Studio,
choose the **Mesh node** card. The wizard asks about your domains (the web addresses
your communities will use), your users, and which images to build. Its last page,
**Review**, shows the exact build command before anything runs.
[Every screen of the Studio wizard](/studio/walkthrough) explains each step.

A small mesh has three machines, each with a job, called its **role**:

```mermaid
flowchart TB
  pki["🖥️ pki machine<br/>the control centre: runs the<br/>cluster, sign-in and the<br/>private network"]
  backend["🖥️ backend machine<br/>runs the services<br/>and stores their data"]
  frontend["🖥️ frontend machine<br/>serves the web pages<br/>browsers load"]
  pki ---|"private network"| backend
  pki ---|"private network"| frontend
  backend ---|"private network"| frontend
```

The machines can be Raspberry Pi 5 boards or ordinary x86_64 PCs. The
[build matrix](/reference/build-matrix) lists every role and every board.

If you build from the command line, every build script accepts `--print-plan`. It checks
all your options, prints what it would do, and stops, without needing root, writing
anything or touching the network. It is a safe way to see what a build will do:

```bash
./build-x86-host-stage4.sh --print-plan -r pki
```

Two defaults worth knowing:

- Wi-Fi and Bluetooth are switched off on the node images. Add `--enable-wifi` or
  `--enable-bluetooth` if you need them.
- The `root` account cannot log in over SSH.

[Build, key, flash and boot from the command line](/tutorials/run-a-mesh) follows this
same path using only scripts.

**Check:** an `.img` (or `.img.xz`) or `.iso` file appears in the `out/` folder. Before you
trust it, search the build log for the words `skipped` and `dropped`. A package that was
quietly left out shows up there; [Build failures by symptom](/troubleshooting/build-failures)
explains what each one means.

---

## 4. Write the KEYS sticks

The images you just built contain no passwords and no keys. Each machine gets those from
its own USB stick, called a **KEYS stick**: formatted as FAT32 and labelled `KEYS`. This
is what makes it safe to build one image and use it on several machines.

```mermaid
flowchart TB
  gen["🔑 Generate the keys<br/>the Studio makes one<br/>folder per machine"] -->|"then"| edit["⚙️ Check each provision.json<br/>its name and its role"]
  edit -->|"then"| write["🔌 Write each folder<br/>to its own USB stick"]
  write -->|"now"| pkiStick["🔌 pki stick<br/>ready to use"]
  write -->|"later"| workers["🔌 backend and frontend sticks<br/>finished in step 7, once<br/>pki gives the join code"]
```

A mesh build in the Studio can generate each machine's keys folder for you. Writing the
stick itself needs a script from a checkout, run as root, because it formats a whole disk.
From the command line, the whole step looks like this:

```bash
./scripts/gen-cluster-secrets.sh                              # secrets the whole mesh shares
./scripts/gen-provision-keys.sh -r pki      -o keys-pki       # one folder per machine
./scripts/gen-provision-keys.sh -r backend  -o keys-backend
./scripts/gen-provision-keys.sh -r frontend -o keys-frontend
sudo ./scripts/make-keys-usb.sh /dev/sdY keys-pki             # one stick per machine
```

Replace `/dev/sdY` with your USB stick. Double-check it: the script erases that disk.

Three defaults decide how the machines behave:

1. **No root password.** The `root` account is locked. The admin user's `sudo` asks for
   the admin's password. `--root-password` and `--sudo-nopasswd` change this.
2. **The cluster does not start itself.** The `provision.json` generated for `pki`,
   `backend` and `frontend` has `"bootstrap": false` in its `kubernetes` block. That
   means the machine only prepares its Kubernetes settings and leaves the rest to you.
   If you want a machine to create or join the cluster by itself on its first start,
   change that value to `true` before you write its stick.
3. **Workers need two things from the first machine.** A worker stick (backend, frontend)
   needs `certs/cluster-ca.crt` and `keystores/truststore.jks` copied from the `pki`
   keys, plus a join code. The join code does not exist until the `pki` machine has
   created the cluster. So write the `pki` stick now, and finish the others in step 7.

`make-keys-usb.sh` only runs on Linux. On Windows you can make a stick by hand: format a
USB stick of 32 GB or less as FAT32 (not exFAT or NTFS, which some machines cannot read),
name it `KEYS`, and copy the machine's keys folder onto it, leaving out the `vault-seed`
folder.

[The KEYS stick](/operations/keys-usb) lists everything a stick can hold.

**Check:** the `pki` machine has its stick, every other machine has a keys folder, and the
`provision.json` in each folder names the right hostname and role.

---

## 5. Start the first machine

Write the `pki` image to its SD card or disk. The Studio can do this straight after a
build: on the Review page, pick an attached device as the target for an image, and it is
written as soon as the build succeeds. The Studio checks the device again just before it
writes. From the command line, `scripts/flash-disk.sh` (or `make flash`) does the same,
and `--list` shows what it would write without needing root.

Put the machine's KEYS stick in and switch it on. On its first start it reads the stick
and sets itself up:

```mermaid
sequenceDiagram
  participant M as 🖥️ pki machine
  participant K as 🔌 Its KEYS stick
  M->>K: Read who may log in<br/>(users and SSH keys)
  M->>K: Read its name<br/>and certificates
  M->>K: Read the private<br/>network key
  M->>K: Read its Kubernetes<br/>settings
  Note over M: Ready. Log in with SSH.
```

If a machine starts without its stick, it still boots and gives you a console login, so
you are never locked out.

**Check:** you can log in to the machine over SSH with the key from its stick, for example
`ssh -i keys-pki/ssh/admin_ed25519 admin@<the machine's address>`.

---

## 6. Bring up the cluster

The **cluster** is your machines working as one. The `pki` machine creates it, and it
does so by itself on its first start if two settings in its `provision.json` are on:
`kubernetes.bootstrap` (off unless you changed it in step 4) and
`hugmesh.gitops.enabled` (already on in a generated `pki` folder).

```mermaid
flowchart TB
  q{"❓ Is kubernetes.bootstrap<br/>true on the pki stick?"}
  q -- yes --> auto["🪄 The machine starts the cluster<br/>(kubeadm init) and installs<br/>ArgoCD, all by itself"]
  q -- no --> manual["⚙️ Turn it on: set it to true, add an empty<br/>.provision-force file, restart with the stick in"]
  manual -->|"then"| auto
  auto -->|"then"| argo["🪄 ArgoCD installs every service<br/>from the list inside the image"]
```

`kubeadm init` is the Kubernetes command that creates a cluster. **ArgoCD** is the
program that then installs every service the mesh should run and keeps them that way.

If you left `kubernetes.bootstrap` off, the machine prepared its settings and will not
read the stick again on its own. To change your mind, set the value to `true` in
`provision.json` on the stick, put an empty file named `.provision-force` next to it,
and restart the machine with the stick in. You can also run `kubeadm init` and the
bootstrap script by hand;
[What the cluster deploys](/operations/gitops-payload#bootstrapping) shows the command.

Watch the cluster settle from the `pki` machine:

```bash
export KUBECONFIG=/etc/kubernetes/admin.conf
kubectl -n devops get applications   # what ArgoCD is installing
kubectl get pods -A                  # every running piece, everywhere
```

**Check:** `kubectl -n devops get applications` lists the platform's applications.

---

## 7. Add the other machines and your own devices

Now finish the worker sticks. On the `pki` machine, ask Kubernetes for a join command:

```bash
sudo kubeadm token create --print-join-command
```

It prints the cluster's address, a token and a `sha256:` hash. Together they are the
join code. Here is where each piece goes:

```mermaid
flowchart TB
  pki["🖥️ pki machine<br/>prints the join command"] -->|"part 1"| token["🔑 The token<br/>a one-time password"]
  pki -->|"part 2"| hash["🔑 The sha256: hash<br/>proves it is your pki"]
  token -->|"goes into"| json["⚙️ Each worker's provision.json<br/>(kubernetes.join)"]
  hash -->|"goes into"| json
  json -->|"then"| stick["🔌 Write the worker's stick"]
  stick -->|"then"| boot["☸️ Start the worker<br/>it joins the cluster"]
```

Put the token and the hash into `kubernetes.join` in each worker's `provision.json`, set
`kubernetes.bootstrap` to `true` there too, and write the sticks as in step 4. (A `pki`
machine that created the cluster by itself also saved one join command in
`/etc/hugmesh/kubeadm-join.cmd`.)

Then write and start the `backend` and `frontend` machines the same way, each with its
own stick. With `kubernetes.bootstrap` on, each joins the cluster on its first start.
With it off, run the printed `kubeadm join` command on the machine yourself.

Your own computers and phones join the mesh as **clients**: they use it, but they do not
run any of it.

- Laptops, Chromebooks and desktops use a [mesh desktop image](/devices/client-images).
- A Linux or Windows computer that already runs Docker can
  [join with Docker](/operations/docker-mesh-node) without reinstalling.
- Phones and headsets are set up with [device management](/devices/mobile-device-management).

**Check:** `kubectl get nodes` lists every machine as `Ready`.

---

## 8. Brand it and go live

Make the mesh yours: the boot screen, the sign-in page's look, the wallpaper and the
accent colour. The sign-in page's look is applied when its container starts, so you do
not need to rebuild anything, and the Studio shows you a real screenshot of the sign-in
page before you commit.

Then decide who can reach it. A new mesh is only reachable on your own network. You can
open it up in one or more of these ways:

```mermaid
flowchart LR
  mesh["🖥️ Your mesh<br/>who can reach it?"] -->|"default"| home["🏠 Home network only<br/>devices in your house"]
  mesh -->|"private"| tor["🧅 Tor onion address<br/>anywhere, with Tor"]
  mesh -->|"public"| dns["📡 A web address<br/>a name anyone can type"]
  mesh -->|"public"| tunnel["🔗 A tunnel<br/>no router ports opened"]
```

Each one is a choice you make on purpose. [Go live with the wizard](/operations/go-live-wizard)
walks through them, [Tor onion service](/operations/tor-hidden-service) covers Tor, and
[Put your mesh online](/tutorials/serve-your-mesh) follows the whole path from a sign-in
page at home to a public one.

**Check:** your sign-in page answers at the address you chose.

---

## 9. Add more services

Some services are switched on from the start and some are off until you want them:

| On from the start (you can switch them off) | Off until you switch them on |
|---|---|
| Fediverse server (Akkoma) | Games |
| Chat (Matrix, run by tuwunel) | Video (LocalTube) |
| Forum (phpBB) | Live streaming (Owncast) |

The Studio asks which services each domain should have. For now it only records your
answer: the cluster does not yet run a different set of services for each domain.
[Choose which services run](/operations/optional-services) has the details.

Writing a brand-new service is a different job;
[Add a service to the mesh](/developer-guide/expanding-the-mesh) covers it.

---

## If a step does not work

Most build problems have been seen before and have a known fix. Copy the error text you
see and look it up in [Build failures by symptom](/troubleshooting/build-failures). To
explore how the cluster is laid out without any hardware at all, see
[Run the cluster locally with kind](/operations/kind-local-bringup).
