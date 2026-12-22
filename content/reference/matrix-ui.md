---
title: "Chat web app (Matrix)"
section: "reference"
slug: "matrix-ui"
summary: "An Element-like Matrix chat client inside the host shell."
---

The chat web app is a Matrix client in the style of Element, built into the host shell.
The mesh's Matrix server is tuwunel, which is on by default and can talk to the wider
Matrix network.

Besides rooms and messages, it renders members' visual-novel characters, with stickers.
A moderator or admin can keep a member's chat local-only, so it does not federate
outside the mesh.

Two features are written but do not work on a deployed mesh yet. Character voices wait
for a speech service that has not been built, and stay off. *Shadows of the Net*, a 3D
chat room, loads its scene from the games service's address, and no deployment serves
that address yet.

## How it fits

The web app is a Matrix client built into the host shell, talking to the mesh's Matrix server.

```mermaid
flowchart TB
  m["💬 A member with the<br/>Matrix role"] --> shell["🧩 Host shell<br/>mounts it at<br/>/social/matrix"] --> ui["🧩 Chat web app<br/>rooms, messages,<br/>characters, stickers"] --> srv["💬 tuwunel<br/>the Matrix server"]
  srv -. "unless kept local-only" .-> net["🌐 The wider<br/>Matrix network"]
```

## Where it appears

The host shell mounts it at `/social/matrix`.

## Who can open it

Any signed-in member who has finished registering. Moderation controls appear in tiers:
moderators and admins see the moderator controls, and only admins see the admin
controls. The APIs check the same roles on the server.

## More detail

For how it is put together and how to build and test it, see the [`hugmesh-matrix-ui` README](https://github.com/hugmesh/hugmesh-matrix-ui/blob/main/README.md).
