---
sidebar_position: 2
description: "ZapScript launch commands: launch games and media by file path, system identifier, or title ID using Zaparoo tokens."
keywords: [zapscript launch, zaparoo launch command, launch game zapscript, title id zaparoo]
---

# Launch

These commands launch games, systems, and other media.

## launch

Launches media from a path or identifier.

The `launch` command is implied when no command prefix is used (Auto Launch mode). For example, `Genesis/Sonic the Hedgehog.md` on its own launches that game.

### Syntax

```zapscript
**launch:<path>
```

### Arguments

**`path`** (required)
The media to launch. Accepts multiple formats - see [Path Formats](#path-formats) below.

### Advanced arguments

| Argument            | Type       | Default | Description                                                        |
| ------------------- | ---------- | ------- | ------------------------------------------------------------------ |
| `launcher`          | string     | -       | Explicit launcher override. Wins over stored per-media overrides and system defaults. |
| `system`            | string     | -       | Select the system for a file path and apply its launcher defaults  |
| `action`            | string     | `run`   | `run` to launch, `details` to show info (launcher support varies)  |
| `set_name`          | string     | -       | Platform-specific launcher/core name override                      |
| `set_name_same_dir` | string     | -       | Platform-specific flag for keeping the original game directory     |
| `name`              | string     | -       | Custom display name for remote downloads                           |
| `pre_notice`        | string     | -       | Message to show before launching                                   |
| `slot`              | string     | `primary` | Media slot to play in: `primary` or `background` ([audio](../play/audio.md)) |

### Examples

Launch a game using system lookup (Auto Launch mode - no `**launch:` prefix needed):

```zapscript
Genesis/Sonic the Hedgehog (USA).md
```

Launch from an absolute path:

```zapscript
/media/fat/games/Genesis/Sonic.md
```

Launch with a specific launcher override:

```zapscript
@Genesis/Sonic the Hedgehog?launcher=LLAPIMegaDrive
```

Set a launcher for other game cards scanned from a reader, using a [launch modifier card](#launch-modifier-cards):

```zapscript
**launch?launcher=LLAPIMegaDrive
```

If a media row has a stored launcher override from [`media.meta.update`](../core/api/methods.md#mediametaupdate), Core uses it automatically for title, search, path, random, and history launches. A `?launcher=` argument on the token is still an explicit one-off override and takes priority.

Open a Steam game's details page instead of launching:

```zapscript
steam://1145360?action=details
```

Use a MiSTer set name for a one-off launch:

```zapscript
@NES/Mega Man 2?set_name=RA_NES&set_name_same_dir=1
```

Play an audio file as background music so it keeps playing while you launch games:

```zapscript
/media/fat/music/album/track01.flac?slot=background
```

Audio files, chiptunes, MIDI, CD rips, audio playlists, and internet radio streams launch through Core's built-in [audio playback](../play/audio.md). The `slot` argument is only used by audio playback; other launchers ignore it.

`set_name` and `set_name_same_dir` are currently used by MiSTer launchers. Unsupported platforms may ignore them. On MiSTer, `set_name` maps to the MGL `<setname>` tag. Add `set_name_same_dir=1` when you want a separate core config name while still loading games from the original core folder. Without `set_name_same_dir=1`, MiSTer also changes the core's games folder.

### Launch modifier cards

A launch modifier card changes how the game cards you scan after it launch, such as which launcher they use. It launches nothing itself. It's a `**launch` command with no path, only `launcher`, `set_name`, `set_name_same_dir`, or `action` arguments:

```zapscript
**launch?launcher=RetroArch
```

```zapscript
**launch?set_name=GBC&set_name_same_dir=yes
```

How long it lasts depends on the card's [scan mode](../core/config/readers.md#scan-mode):

- **Tap mode**, or a reader that can't detect removal: it applies to the next game launched from a reader, and expires if nothing launches within five minutes.
- **Hold mode** on a reader that detects removal: it applies to every game launched while the card stays on the reader. With two readers, leave the modifier card on one and scan games on the other. If you lift the card before any game launches, it applies to the next launch only, so you can also place the modifier, lift it, then place the game on the same reader.

Modifiers only apply to games launched by scanning a card, not to launches from the App, hooks, or playlists. They replace the game card's own arguments of the same name. With modifier cards on several readers, the newest card wins for each argument. `set_name` and `set_name_same_dir` always come from the same card.

A modifier card with an unknown launcher, an `action` other than `run` or `details`, or an empty value is refused with the fail sound when scanned.

### Path formats

The `launch` command supports several path formats, tried in this order:

1. **Remote URLs** (http://, https://, smb://) - if `system` argument provided
2. **Absolute paths** (starting with `/`)
3. **URI schemes** (steam://, etc.)
4. **Relative paths** - searched in game folders
5. **Title ID** - `System/Title` without file extension
6. **System lookup** - `System/path/to/file.ext`
7. **Search queries** - if path contains `*`

#### Title ID

The portable format for tokens that work across devices. Start with `@`, then the system and the game's title:

```zapscript
@Genesis/Sonic the Hedgehog
@SNES/Super Mario World
@N64/Legend of Zelda Ocarina of Time
```

This runs [`launch.title`](#launchtitle), which uses fuzzy matching to find the game whatever its file is called on each device.

Without the `@`, a `System/Title` path with no file extension is read as a title too. A title that contains `*` or ends in something that looks like a file extension is read as a search or a path instead, so the `@` form is the reliable one.

**With tags** to filter specific versions:

```zapscript
@SNES/Super Mario World (region:us)
@Genesis/Sonic (-unfinished:demo)
@N64/Zelda (~region:us) (~region:eu)
```

Tag operators:

- `(tag:value)` or `(+tag:value)` - must have this tag (AND)
- `(-tag:value)` - must not have this tag (NOT)
- `(~tag:value)` - at least one `~` tag of each tag type must match (OR within a type)

See the [Tags documentation](../library/tags.md) for available filters.

#### System lookup

Uses the system ID as a virtual folder:

```zapscript
N64/1 US - A-M/Game.z64
TurboGrafx16/Game.pce
PCEngine/Game.pce
```

Works across different devices with the same internal folder structure. System aliases are supported. On Windows, a backslash works as the separator too, such as `Dreamcast\Game.chd`.

#### Absolute path

Direct path starting with `/`:

```zapscript
/media/fat/games/Genesis/Game.md
```

#### Relative path

Path relative to game folders:

```zapscript
Genesis/1 US - Q-Z/Game.md
_Arcade/Game.mra
```

Similar to system lookup but uses the exact system games folder name.

#### Select a system for a file path

Add `?system=<id>` when a local file's path and extension do not identify one system. This is useful for top-level relative files and formats such as `.bin` that several systems share:

```zapscript
SomeGame.bin?system=Genesis
```

Core uses any launcher default configured for the system. Otherwise, it uses the system and file extension to select a launcher. An explicit `?launcher=` still takes priority.

#### Search queries

Paths containing `*` are automatically handled as media database search queries:

```zapscript
Genesis/*sonic*
SNES/*mario world*
```

This delegates to [`launch.search`](#launchsearch) internally, launching the first indexed match.

#### Zip file paths

On MiSTer, paths can reference files inside zip archives:

```zapscript
_Arcade/@Arcade - Konami.zip/Pong.mra
Genesis/@Genesis - 2022-05-18.zip/Sonic.md
```

#### URI schemes

URIs are passed directly to the appropriate platform launcher:

```zapscript
steam://1145360
```

### Remote install

Download and install media from SMB or HTTP URLs:

```zapscript
smb://10.0.0.123/Games/path/to/file.bin?system=Genesis
http://10.0.0.123/path/to/file.bin?system=Genesis
```

The `system` argument is required for remote URLs. Files are cached locally after first download. Authentication can be configured in [auth.toml](../core/config/service.md#auth-file).

---

## launch.title

Launches media by title ID.

### Syntax

```zapscript
@<system>/<title>
**launch.title:<system>/<title>
```

The `@` prefix is shorthand for `**launch.title:`. Both forms are equivalent.

### Arguments

**`system`** (required)
The system ID (e.g., `Genesis`, `SNES`, `N64`).

**`title`** (required)
The game title to search for. Supports fuzzy matching.

**Inline tags** can be added after the title:

```zapscript
@SNES/Super Mario World (region:us)
@Genesis/Sonic (-unfinished:demo)
```

### Advanced arguments

| Argument            | Type       | Default | Description                                                        |
| ------------------- | ---------- | ------- | ------------------------------------------------------------------ |
| `launcher`          | string     | -       | Explicit launcher override. Wins over stored per-media overrides and system defaults. |
| `tags`              | string     | -       | Tag filters (alternative to inline format)                         |
| `action`            | string     | `run`   | `run` to launch, `details` to show info                            |
| `set_name`          | string     | -       | Platform-specific launcher/core name override                      |
| `set_name_same_dir` | string     | -       | Platform-specific flag for keeping the original game directory     |

### Examples

Launch Sonic using title matching:

```zapscript
@Genesis/Sonic the Hedgehog
```

Launch the US version of Super Mario World:

```zapscript
@SNES/Super Mario World (region:us)
```

Use the `tags` argument instead of inline format:

```zapscript
@Genesis/Sonic?tags=region:us,lang:en
```

---

## launch.system

Launches a system/emulator without loading specific media.

:::note Platform Support
Launching a system by ID is supported on [MiSTer](../platforms/mister/index.md). The `menu` argument returns to the platform's menu or frontend where supported, including [Batocera](../platforms/batocera/index.md). The `launcher` argument is MiSTer only.
:::

### Syntax

```zapscript
**launch.system:<system>
```

### Arguments

**`system`** (required)
The [system ID](../library/systems.md) to launch. Use `menu` to return to the main menu.

### Advanced arguments

| Argument   | Type       | Default | Description           |
| ---------- | ---------- | ------- | --------------------- |
| `launcher` | string     | -       | Boot this launcher's core for the system without loading media. MiSTer only. Launcher IDs are matched case-insensitively. |

With `launcher`, Core reports an error if the launcher does not exist, belongs to a different system, has no selectable core, or its core file is not installed. See [alternate launchers](../platforms/mister/alternate-launchers.md) for the available IDs.

### Examples

Launch the Atari 2600 system:

```zapscript
**launch.system:Atari2600
```

Launch WonderSwan Color, useful for meta-systems without their own core:

```zapscript
**launch.system:WonderSwanColor
```

Boot an alternate core for a system with no game loaded:

```zapscript
**launch.system:Nintendo64?launcher=80MHzNintendo64
```

Return to the main menu:

```zapscript
**launch.system:menu
```

---

## launch.random

Launches a random game from specified systems or search criteria.

### Syntax

```zapscript
**launch.random:<query>
```

### Arguments

**`query`** (required)
One of the following formats:

| Format                    | Description                    |
| ------------------------- | ------------------------------ |
| `<system>`                | Random game from one system    |
| `<system1>,<system2>,...` | Random from multiple systems   |
| `all`                     | Random from any system         |
| `/path/to/folder`         | Random file from a folder      |
| `<system>/*pattern*`      | Random indexed media matching a search query |
| `deck://<id or name>`     | Random item from a [deck](../play/playlists.md#deck) |
| Library list              | Random game from a [library list](../play/playlists.md#library-list), such as `favorites://` or `playlater://` |
| Kodi collection           | Random episode or song from a [Kodi show, album, or artist](../play/playlists.md#kodi-collection) |

When the selected [system has fallbacks](../library/systems.md#usage-notes), Core tries the requested system first and only moves to the next fallback tier when no matching media exists.

If the picked game cannot be launched, Core tries another candidate, up to 16 in total. Launchable virtual entries, such as `steam://` games, are drawn from the media database like file paths, so `tags` filters apply to them too.

### Advanced arguments

| Argument            | Type       | Default | Description                                                        |
| ------------------- | ---------- | ------- | ------------------------------------------------------------------ |
| `launcher`          | string     | -       | Explicit launcher override. Wins over stored per-media overrides and system defaults. |
| `tags`              | string     | -       | Tag filters to narrow results                                      |
| `action`            | string     | `run`   | `run` to launch, `details` to show info                            |
| `set_name`          | string     | -       | Platform-specific launcher/core name override                      |
| `set_name_same_dir` | string     | -       | Platform-specific flag for keeping the original game directory     |
| `advance`           | duration   | -       | Roll a new random game after this much playing time                |
| `idle`              | duration   | -       | Roll a new random game after this long with no input               |
| `countdown`         | duration   | `10s`   | Countdown after a game exits. Needs `advance` or `idle`            |

### Examples

Launch a random SNES game:

```zapscript
**launch.random:snes
```

Launch a random game from SNES, NES, or Genesis:

```zapscript
**launch.random:snes,nes,genesis
```

Launch a random game from any system:

```zapscript
**launch.random:all
```

Launch a random file from a folder, useful for MGL collections:

```zapscript
**launch.random:/media/fat/_#Favorites
```

Launch a random Genesis game matching "sonic" in the media database:

```zapscript
**launch.random:Genesis/*sonic*
```

Launch a random Mario game from any system:

```zapscript
**launch.random:all/*mario*
```

Launch a random Japanese game from your favorites:

```zapscript
**launch.random:favorites://?tags=region:jp
```

Launch a random arcade game, and switch to another one every 15 minutes:

```zapscript
**launch.random:Arcade?advance=15m
```

`advance` and `idle` turn the command into a one-item playlist that repeats, so it keeps rolling until you stop it or launch something else. They work the same way as on [playlists](../play/playlists.md#timed-and-idle-switching).

`all` leaves out the `Script` and `Application` systems, so a random pick never runs a script or opens an app. Name either system to include it.

:::info System Weighting
When multiple systems are specified, a system is picked at random first (with equal weight per system), then a random game is selected from that system. This prevents systems with larger libraries from dominating random picks.
:::

---

## launch.search

Searches indexed media and launches the first result.

### Syntax

```zapscript
**launch.search:<query>
**launch.search:<system>/<query>
```

### Arguments

**`query`** (required)
A media database search query. `*` can be used for broad partial matches.

**`system`** (optional)
The system ID to search within. If omitted, searches all systems. When the selected [system has fallbacks](../library/systems.md#usage-notes), Core searches the requested system first and only moves to the next fallback tier when no matching media exists.

### Advanced arguments

| Argument            | Type       | Default | Description                                                        |
| ------------------- | ---------- | ------- | ------------------------------------------------------------------ |
| `launcher`          | string     | -       | Explicit launcher override. Wins over stored per-media overrides and system defaults. |
| `tags`              | string     | -       | Tag filters to narrow results                                      |
| `action`            | string     | `run`   | `run` to launch, `details` to show info                            |
| `set_name`          | string     | -       | Platform-specific launcher/core name override                      |
| `set_name_same_dir` | string     | -       | Platform-specific flag for keeping the original game directory     |

### Examples

Find and launch the first indexed game matching "mario" from any system:

```zapscript
**launch.search:*mario*
```

Find and launch the first indexed SNES game matching "mario":

```zapscript
**launch.search:SNES/*mario*
```

Find a more specific match, such as a US version of a Super Mario game:

```zapscript
**launch.search:SNES/super mario*(*usa*
```

:::info
Search queries are case insensitive and use the indexed media database, not direct filesystem globbing.
:::

---

## launch.last

Launches a recently played game from playtime history.

### Syntax

```zapscript
**launch.last
**launch.last:<offset>
```

### Arguments

**`offset`** (optional)
Which recent game to launch, where `1` is the most recently played.
Defaults to `1`. Duplicate plays of the same game are collapsed, so
`2` is the previous *different* game, `3` the one before that, and so on.

### Advanced arguments

| Argument            | Type       | Default | Description                                                        |
| ------------------- | ---------- | ------- | ------------------------------------------------------------------ |
| `launcher`          | string     | -       | Explicit launcher override. Wins over stored per-media overrides and system defaults. |
| `action`            | string     | `run`   | `run` to launch, `details` to show info                            |
| `set_name`          | string     | -       | Platform-specific launcher/core name override                      |
| `set_name_same_dir` | string     | -       | Platform-specific flag for keeping the original game directory     |

### Examples

Relaunch the most recently played game:

```zapscript
**launch.last
```

Launch the previously played game, skipping the most recent one:

```zapscript
**launch.last:2
```

Cycle back to the third most recently played unique game:

```zapscript
**launch.last:3
```

:::info
Requires [playtime tracking](../play/play-controls.md#playtime-limits) to have recorded history. If not enough unique games are in history to satisfy the offset, the command logs a warning and does nothing.
:::
