---
title: "Fediverse web app (Mastodon and Akkoma)"
section: "reference"
slug: "mastodon-ui"
summary: "A fediverse client for the mesh's Mastodon or Akkoma server."
---

The fediverse web app is the mesh's client for its fediverse server. It speaks the
Mastodon client API, so it works with either server: a cluster runs Akkoma, and the
local Docker stack can run Mastodon or Akkoma.

Members post, follow and reply across the fediverse. Moderation actions appear in tiers
by role, and an admin can keep a member's fediverse account local-only. Images a member
uploads can pass through the optional
[AI cloak](/developer-guide/media-poisoner-worker) first.

## How it fits

The web app is a client for the mesh's fediverse server. It speaks the Mastodon client API, so it works with Akkoma (the cluster) or Mastodon (the local Docker stack).

```mermaid
flowchart TB
  m["💬 A member with the<br/>fediverse role"] --> shell["🧩 Host shell<br/>mounts it at<br/>/social/mastodon"] --> ui["🧩 Fediverse web app"] -->|"Mastodon<br/>client API"| srv["💬 Akkoma<br/>(Mastodon in the<br/>local Docker stack)"]
  up["🖼️ An uploaded image"] -. "optionally first" .-> cloak["🧪 AI cloak"] -.-> ui
```

## Where it appears

The host shell mounts it at `/social/mastodon`.

## Who can open it

Signed-in members who also hold the fediverse role (`mastodon`).

## More detail

For how it is put together and how to build and test it, see the [`hugmesh-mastodon-ui` README](https://github.com/hugmesh/hugmesh-mastodon-ui/blob/main/README.md).
