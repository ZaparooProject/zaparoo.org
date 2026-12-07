---
description: "Zaparoo Core is the background service that reads tokens, launches media, manages readers, and exposes the API used by Zaparoo apps and tools."
keywords: [zaparoo core, zaparoo service, zaparoo background service, zaparoo api, open source game launcher]
---

# Zaparoo Core

Zaparoo Core is the service that runs on your MiSTer, PC, handheld, or media device. It sits in the background, watches for scans from [readers](../readers/index.md), reads the [ZapScript](../zapscript/index.md) from matching [tokens](../tokens/index.md), and launches the right game, app, script, or media file for that platform.

Core is the part of Zaparoo you install on the device that has access to your media library and launchers. The [Zaparoo App](../app/index.md), [Web UI](../app/web.md), command line tools, readers, and custom integrations all connect to or are managed by Core.

## What Core does

Core coordinates the main Zaparoo system:

- Manages reader connections for NFC readers, barcode scanners, optical drives, MQTT, file readers, and other supported reader types.
- Reads token data from NFC tags, NFC toys, QR codes, barcodes, optical discs, and mapped sources.
- Applies mappings and runs ZapScript for launches, input actions, playlists, and other commands.
- Builds and searches the local media database so scans can match games, apps, videos, scripts, and other launchable files.
- Starts, monitors, and controls media through built-in or custom [launchers](../library/launchers.md).
- Publishes the [Core API](./api/index.md), a local JSON-RPC API used by the app, web UI, CLI, and integrations.

## Installing and controlling Core

Start with the [platform guides](../platforms/index.mdx) for installation steps. Each platform has its own paths, startup behavior, launchers, and reader notes.

After Core is installed, you can control it through the [Zaparoo App](../app/index.md) on iOS or Android, the embedded [Web UI](../app/web.md) at `http://<device-ip>:7497/app/`, and the [Core API](./api/index.md) for custom tools. Those work everywhere. What you get on the device itself depends on the platform:

| Platform | On the device | Service control |
| -------- | ------------- | --------------- |
| MiSTer | [Terminal UI](./tui.md) from the Scripts menu | `-service` flags |
| Batocera | Terminal UI from the Ports system | `-service` flags |
| Knulli | Terminal UI by running `zaparoo` | `-service` flags |
| Linux, SteamOS, Bazzite, ChimeraOS, Armada | Terminal UI by running `zaparoo` | systemd user service, `-daemon`, `-start` |
| LibreELEC | Terminal UI by running `zaparoo` | `-service` flags |
| RePlayOS, ROCKNIX, AmberELEC, ArkOS, Lakka, RetroPie | Terminal UI by running `zaparoo` | systemd service, `-daemon` |
| muOS | Terminal UI by running `zaparoo` | muOS user init script |
| Recalbox | Terminal UI by running `/tmp/zaparoo-bin/zaparoo-start` | Recalbox user script |
| Windows | System tray menu | Tray menu |

The [command line reference](./cli.md) lists the flags for each platform. Most Core settings live in `config.toml`; see the [configuration reference](./config/index.md) for file locations, option names, and examples.

Core checks for new releases on its own and can install them in place when you opt in. See [Core updates](./updates.md) for how checks, automatic installs, and rollback work on each platform.

## Media database and scraping

Core keeps a rebuildable media database so the app, Web UI, TUI, and ZapScript can search for games and other launchable media. Update it after adding files, installing games in a supported launcher, or changing launcher paths. Scraping is a separate step that imports local metadata and artwork into those indexed records.

The [media database and scraping guide](../library/scraping.md) explains how to update all systems or selected systems, run scrapers, and recover a damaged media database without deleting favorites, history, mappings, or launcher overrides.

## Maintenance and troubleshooting

Use these starting points for Core maintenance tasks:

| Task | Start here |
| ---- | ---------- |
| Reload settings, mappings, or launchers | [Reload Core from the TUI](./tui.md#reload-core) or [command line](./cli.md#reload-core) |
| Restart or manage the Core service | [Platform command-line flags](./cli.md#platform-flags) and your [platform guide](../platforms/index.mdx) |
| Find, view, or export logs | [TUI logs](./tui.md#logs) and the log path in your [platform guide](../platforms/index.mdx) |
| Update the media database or run a scraper | [Media database and scraping](../library/scraping.md) |
| Back up before making changes | [Device backups](../play/backups.md), local for free or automatic with Warp |
| Edit `config.toml` | [Configuration reference](./config/index.md) |
| Recover a corrupt media database | [Database recovery](./cli.md#database-recovery) |
| Update Core | [Core updates](./updates.md); Update All on MiSTer and the Content Downloader on Batocera when they installed Core |
| Uninstall Core | Your [platform guide](../platforms/index.mdx); uninstall steps are platform-specific |

Direct uninstall instructions are available for [MiSTer](../platforms/mister/index.md#uninstall), [Batocera](../platforms/batocera/index.md#uninstall), [LibreELEC](../platforms/libreelec.md#uninstall), [Linux](../platforms/linux/index.md#uninstall), [SteamOS](../platforms/steamos/index.md#uninstall), [Bazzite](../platforms/bazzite.mdx#uninstall), [ChimeraOS](../platforms/chimeraos.mdx#uninstall), [Windows](../platforms/windows/index.md#uninstall), and [RePlayOS](../platforms/replayos.md#uninstall).

## Features and customization

Core includes optional features for larger setups and custom workflows. See [Play and Household](../play/index.mdx) for backups, playlists, audio, play controls, and profiles, [Library and Launching](../library/index.mdx) for scraping, mappings, tags, launchers, media servers, and systems, and [Automation](../automation/index.mdx) for hooks and publishers.

If you are setting up hardware, start with the [readers](../readers/index.md) and [tokens](../tokens/index.md) sections first. If you already have a reader working and want to control what a scan does, start with [ZapScript](../zapscript/index.md).

## For developers

The [Core API](./api/index.md) reference and the [Developer Guide](./contributing/index.md) are maintained in the Core repository and published here automatically, so they read differently from the rest of these docs. The [Zaparoo CLI](https://github.com/ZaparooProject/zaparoo-cli) is the maintained command-line client for scripts, tests, and AI agents.

A client on another device must [pair with Core](./config/service.md#encryption) or send an [API key](./config/service.md#api-keys) on most platforms; the [permissions](./api/index.md#permissions) section of the API reference lists what each kind of client can call.

## Source and license

Zaparoo Core is free and open source under the GPLv3 license. The source code and releases are hosted in the [Zaparoo Core GitHub repository](https://github.com/ZaparooProject/zaparoo-core/).
