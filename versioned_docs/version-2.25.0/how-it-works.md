---
description: "How Zaparoo works: how tokens, readers, Zaparoo Core, ZapScript, and launchers fit together, what is required vs. optional, and how to grow your setup."
keywords: [how zaparoo works, zaparoo overview, zaparoo architecture, what do i need for zaparoo, zaparoo beginner guide]
---

# How Zaparoo Works

Zaparoo connects physical objects to your digital game and media library. You only need a few pieces to launch your first game, and everything else is optional until you want it.

## The core loop

Every scan follows the same four steps:

```mermaid
flowchart LR
  Token["Token (Card, toy, QR, disc)"] --> Reader["Reader (USB NFC, phone, drive)"]
  Reader --> Core["Zaparoo Core (Matches & runs ZapScript)"]
  Core --> Launcher["Launcher (Core, emulator, app, media)"]
```

1. **Token:** A [token](./tokens/index.md) is the physical object you scan, such as an NFC card, sticker, toy, QR code, barcode, optical disc, or USB stick. NFC cards, stickers, and QR codes hold a short line of text (like `@SNES/Super Mario World` or a [ZapScript](./zapscript/index.md) command), not the game files themselves (USB sticks and SD cards can hold either a ZapScript file or the game itself). Read-only tokens such as [NFC toys](./tokens/nfc-toys/index.md) and [barcodes](./tokens/barcodes.md) are matched by their ID using [mappings](./library/mappings.md); [optical discs](./readers/optical-drive.md) can auto-launch supported game discs and audio CDs, carry a `zaparoo.txt` file, or be mapped by disc ID.
2. **Reader:** A [reader](./readers/index.md) scans the token and sends it to Core. Most people start with a [PN532 USB NFC reader](./readers/nfc/pn532-usb.md). Other options include scanning with your phone (using [Zaparoo App Pro](./app/index.md#zaparoo-app-pro) for NFC, QR codes, and barcodes, or a phone camera with configured [launch URLs](./tokens/qr-codes.md#phone-camera-url)), barcode scanners, optical drives, cartridge bridges, and DIY wireless [ZapESP32](./zapesp32/index.md) readers.
3. **Zaparoo Core:** [Zaparoo Core](./core/index.md) runs in the background on the device that plays your games. It applies any [mappings](./library/mappings.md), enforces [play controls](./play/play-controls.md), and runs the token's ZapScript, querying its indexed [media database](./library/scraping.md) to match titles and searches.
4. **Launcher:** Core hands the matched game, app, script, or media file to the right [launcher](./library/launchers.md) on your [platform](./platforms/index.mdx), such as a MiSTer core, Steam, RetroArch, a standalone emulator, or the built-in audio player.

## What you need and what is optional

Zaparoo has several projects under the same name. Only the first three rows are needed to get started:

| Piece | Required? | What it does |
| --- | --- | --- |
| [Zaparoo Core](./core/index.md) | Yes | Runs on your gaming device (MiSTer, Batocera, SteamOS, Windows, Linux, handhelds, and more). |
| [Tokens](./tokens/index.md) | Yes | The cards, toys, QR codes, barcodes, discs, or drives you scan. |
| [Reader](./readers/index.md) | Yes | Hardware that scans tokens, or your phone when scanning with App Pro or configured launch URLs. |
| [Zaparoo App](./app/index.md) | Optional | Free iOS and Android app for browsing your library, writing NFC cards, and changing settings. You can also use Core's built-in [Web UI](./app/web.md), [Terminal UI](./core/tui.md), or [CLI](./core/cli.md). |
| [Zaparoo Designer](./designer/index.md) | Optional | Free browser tool for making printable card artwork and [labels](./labels/index.md). |
| [Zaparoo Frontend](./frontend/index.mdx) | Optional | TV and controller-friendly library browser for MiSTer FPGA. |
| [Zaparoo Online](./online/index.md) | Optional | Free account for virtual cards, shareable decks, play history sync, library sync, and the User API. [Warp](./online/index.md#cloud-backup-with-warp) adds automatic cloud backups and includes App Pro. |

## Start small, grow when you want

You do not need to learn the whole ecosystem up front. Most setups grow in stages:

1. **Launch your first game.** Use the [Setup Guide](/start/) to pick your platform, token type, and reader, install Core, and write one card.
2. **Build a physical collection.** Design card art in [Zaparoo Designer](./designer/index.md), follow the [printing guide](./labels/printing-guide.md), choose cases or binders in [token storage](./tokens/storage/index.md), or map [Amiibo and other NFC toys](./tokens/nfc-toys/index.md) and [game box barcodes](./tokens/barcodes.md).
3. **Set up a living room, family, or arcade machine.** Put folders or decks on one card with [playlists](./play/playlists.md), play music or chiptunes with [audio playback](./play/audio.md), add per-person [device profiles](./play/profiles.md), turn on [play controls](./play/play-controls.md) for launch guard and playtime limits, and protect your setup with [device backups](./play/backups.md).
4. **Customize and automate.** Write multi-step [ZapScript](./zapscript/index.md), link [media servers](./library/media-servers.md) (Plex, Jellyfin, and RomM), add [custom launchers](./library/custom-launchers.md), trigger scripts and smart-home events with [hooks](./automation/hooks.md) and [publishers](./automation/publishers.md), or build your own tools against the [Core API](./core/api/index.md).

Ready to set up your hardware? Start with the [Setup Guide](/start/), jump to a specific recipe in [Common Tasks](./common-tasks.md), or look up terms like NDEF, UID, and launcher in the [Glossary](./glossary.md).
