---
title: "Live streaming console (Owncast)"
section: "reference"
slug: "owncast-ui"
summary: "Manage the optional Owncast live-streaming server."
---

The live streaming console is for the mesh's Owncast server. A streamer sets their
stream's title and description and whether it is public. Admins and moderators grant,
time out, ban and restore a member's right to broadcast. With **Avatar cam**, a streamer
can go live as their own 2D avatar instead of on camera.

Live streaming is optional and off by default
([Choose which services run](/operations/optional-services)).

## How it fits

A member reaches this web app through the host shell, and the app does nothing on its own: every action goes to its API, which checks it again.

```mermaid
flowchart TB
  m["👤 A member with<br/>the owncast role"] --> shell["🧩 Host shell<br/>mounts it at<br/>/owncast"] --> ui["🧩 Live streaming console"] --> api["🧩 Live streaming API<br/>checks every<br/>action again"]
```

## Where it appears

The host shell mounts it at `/owncast`, and shows it in the menu only to members whose
role allows it.

## Who can open it

Members with the `owncast` role, and admins and superadmins. Broadcasting itself also
needs a grant from an admin;
see the [live streaming API](/reference/owncast-bff).

## More detail

For how it is put together and how to build and test it, see the [`hugmesh-owncast-ui` README](https://github.com/hugmesh/hugmesh-owncast-ui/blob/main/README.md).
