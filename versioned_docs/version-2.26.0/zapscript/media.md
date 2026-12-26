---
sidebar_position: 5
description: "ZapScript media control commands: stop the running game, send it pause or save state controls, take a screenshot, and add it to a library list or deck."
keywords: [zapscript stop, zapscript control, zaparoo screenshot, zapscript save state, zapscript favorites, zaparoo media control]
---

# Media Control

These commands act on the game or media that is already running: stop it, send it a control such as pause or save state, take a screenshot, or add it to one of your library lists.

## stop

Stops the currently running media and returns to the menu.

### Syntax

```zapscript
**stop
```

### Arguments

None.

### Advanced arguments

| Argument | Type   | Default      | Description                                                                        |
| -------- | ------ | ------------ | ---------------------------------------------------------------------------------- |
| `slot`   | string | `foreground` | Target media slot: `foreground` (default) or `background` for background audio.    |

### Examples

Stop whatever is currently playing and return to the menu:

```zapscript
**stop
```

Only stop if media is currently playing:

```zapscript
**stop?when=[[media_playing]]
```

Stop only [background audio](../play/audio.md) and close any background playlist, leaving the game in the main slot running:

```zapscript
**stop?slot=background
```

---

## control

Dispatches a [launcher control](../library/launchers.md#launcher-controls) action to the active media's launcher. This allows you to send commands to whatever is currently playing, such as pausing, saving state, or skipping tracks.

### Syntax

```zapscript
**control:<action>
```

### Arguments

**`action`** (required)
The control action to dispatch. Available actions depend on the launcher handling the currently active media.

Defined action names include:
- `toggle_pause` - Pause or unpause
- `pause` - Pause
- `resume` - Resume
- `save_state` - Save the current state
- `load_state` - Load a saved state
- `save_ram` - Save RAM data
- `toggle_menu` - Toggle an in-game menu
- `reset` - Reset the active media
- `stop` - Stop the active media
- `fast_forward` - Fast forward
- `rewind` - Rewind
- `next` - Skip to next track or disc
- `previous` - Go to previous track or disc
- `toggle_tray` - Open or close the emulated disc tray
- `cheat` - Turn a game cheat on or off
- `insert_coin` - Insert a coin, for the player set with `player` (default 1)
- `mouse_emulation` - On MiSTer, lock the controller into moving and clicking the mouse pointer, or release it

### Advanced arguments

| Argument  | Type       | Default | Description                                                        |
| --------- | ---------- | ------- | ------------------------------------------------------------------ |
| `slot`    | string     | `primary` | Media slot to control: `primary` or `background` ([audio](../play/audio.md)). For `save_state` and `load_state`, the save state slot number instead, where the launcher [supports it](../library/launchers.md#current-support) |
| `seconds` | number     | `10`    | Seek amount for `fast_forward` and `rewind` on [audio playback](../play/audio.md) |
| `name`    | string     | -       | For `cheat`, the cheat's file name in the game's cheat files. The extension can be left off |
| `mode`    | string     | `on`    | For `cheat`: `on`, `off`, `toggle`, or `clear` to turn every cheat off. `clear` takes no `name`. For `mouse_emulation`: `on`, `off`, or `toggle` |
| `player`  | number     | `1`     | For `insert_coin`, the player to insert the coin for |

### Examples

Pause or unpause the currently playing media:

```zapscript
**control:toggle_pause
```

Save the current state, such as a save state in an emulator:

```zapscript
**control:save_state
```

Save to state slot 2:

```zapscript
**control:save_state?slot=2
```

Pause [background music](../play/audio.md) without affecting the active game:

```zapscript
**control:pause?slot=background
```

Toggle a cheat in the running MiSTer game:

```zapscript
**control:cheat?name=Infinite Lives&mode=toggle
```

Launch a DOS game and let the controller work the mouse:

```zapscript
**launch:/media/fat/games/AO486/Myst.vhd||**control:mouse_emulation
```

On MiSTer, `cheat`, `save_ram`, and `mouse_emulation` need the [Zaparoo Main build](../platforms/mister/main.md). Cheats use the same cheat files as the MiSTer OSD, and RetroAchievements hardcore mode blocks them.

:::info
Media must be actively playing for this command to work. If no media is active, the command will return an error. The available actions depend on the launcher, and not all launchers support all actions.
:::

---

## screenshot

Captures the current platform display and saves the screenshot to disk.

:::note Platform Support
Currently supported on [MiSTer](../platforms/mister/index.md) and [RePlayOS](../platforms/replayos.md).
:::

### Syntax

```zapscript
**screenshot
```

### Arguments

None.

### Examples

Capture a screenshot of the current display:

```zapscript
**screenshot
```

---

## collection.add

Adds the running game to one of your [library lists](../play/playlists.md#library-list) or to a [deck](../play/playlists.md#deck).

### Syntax

```zapscript
**collection.add:<list>
```

### Arguments

**`list`** (required)
`favorites://`, `liked://`, `disliked://`, `playlater://`, `hidden://`, or `deck://<id or name>`. Decks must be your own and not locked.

### Examples

Add the running game to your favorites:

```zapscript
**collection.add:favorites://
```

Add the running game to a deck:

```zapscript
**collection.add:deck://Party Games
```

The command fails when no game is running. Adding a game that is already in the list changes nothing. Both `collection.add` and `collection.remove` are refused from a script you don't control, such as an item in someone else's deck.

---

## collection.remove

Removes the running game from one of your library lists or decks. It takes the same lists as [`collection.add`](#collectionadd), and removing a game that isn't in the list changes nothing.

### Syntax

```zapscript
**collection.remove:<list>
```

### Examples

Take the running game off your play later list:

```zapscript
**collection.remove:playlater://
```
