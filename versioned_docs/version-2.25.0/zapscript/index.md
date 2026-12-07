---
description: ZapScript is the scripting language written to Zaparoo tokens. Tap a card, launch anything. Reference for all commands and syntax.
keywords: [zapscript, zaparoo scripting language, zapscript commands, nfc scripting, zaparoo token script]
---

# ZapScript

ZapScript is a small scripting language written to the storage of Zaparoo tokens. It tells Zaparoo what to do when a token is scanned. Through regular use you won't need to write much yourself, but you can use it to customize launching or add scripted actions. The [Zaparoo App](../app/index.md) is the easiest way to write ZapScript to tokens. If you write ZapScript by hand, read [Syntax](./syntax.md) first.

## Write your first card

Most cards only need the name of a game. The [Zaparoo App](../app/index.md) writes that for you when you pick a game from your library, and the [Web UI](../app/web.md) does the same from a browser. When you want a card to do something else, write ZapScript by hand in the App's **Custom write** or ZapScript editor:

1. Start with a launch. `@Genesis/Sonic the Hedgehog` launches a game by system and title; `**launch.random:SNES` picks one at random.
2. Add more commands with `||` between them. `**delay:1000||@SNES/Super Mario World` waits a second first.
3. Tune a command with `?` arguments. `@N64/GoldenEye 007?launcher=80MHzNintendo64` picks a specific launcher.

That covers most cards. [Syntax](./syntax.md) explains the rest: escaping, quoting, `when` conditions, and expressions.

## Quick reference

### Launch

Launch games, systems, and other media. See [Launch](./launch.md).

| Command | Description |
|---------|-------------|
| [`launch`](./launch.md) | Launch media from a path or identifier |
| [`launch.title`](./launch.md#launchtitle) | Launch by title ID with explicit syntax |
| [`launch.system`](./launch.md#launchsystem) | Launch a system/emulator |
| [`launch.random`](./launch.md#launchrandom) | Launch a random game |
| [`launch.search`](./launch.md#launchsearch) | Search indexed media and launch the first result |
| [`launch.last`](./launch.md#launchlast) | Launch a recently played game |

### Input

Press keys and buttons, type text, and insert coins. See [Input](./input.md).

| Command | Description |
|---------|-------------|
| [`input.keyboard`](./input.md#inputkeyboard) | Simulate keyboard input |
| [`input.text`](./input.md#inputtext) | Type a string of literal text |
| [`input.gamepad`](./input.md#inputgamepad) | Simulate gamepad input |
| [`input.coinp1` to `input.coinp4`](./input.md#inputcoinp1--inputcoinp2--inputcoinp3--inputcoinp4) | Insert coins for players 1 to 4 |

### Playlist

Play, queue, and step through playlists. See [Playlist](./playlist.md).

| Command | Description |
|---------|-------------|
| [`playlist.play`](./playlist.md#playlistplay) | Load and play a playlist |
| [`playlist.load`](./playlist.md#playlistload) | Load a playlist without playing |
| [`playlist.open`](./playlist.md#playlistopen) | Open playlist picker menu |
| [`playlist.stop`](./playlist.md#playliststop) | Stop and clear playlist |
| [`playlist.pause`](./playlist.md#playlistpause) | Pause playlist |
| [`playlist.next`](./playlist.md#playlistnext) | Next playlist item |
| [`playlist.previous`](./playlist.md#playlistprevious) | Previous playlist item |
| [`playlist.goto`](./playlist.md#playlistgoto) | Jump to playlist position |

### Media control

Act on the game that is already running. See [Media control](./media.md).

| Command | Description |
|---------|-------------|
| [`stop`](./media.md#stop) | Stop current media |
| [`control`](./media.md#control) | Send a control action to the active media's launcher |
| [`screenshot`](./media.md#screenshot) | Capture the current platform display |
| [`collection.add`](./media.md#collectionadd) | Add the running game to a library list or deck |
| [`collection.remove`](./media.md#collectionremove) | Remove the running game from a library list or deck |

### Script flow

Wait, end a script early, or run a script kept in a file. See [Script flow](./flow.md).

| Command | Description |
|---------|-------------|
| [`delay`](./flow.md#delay) | Pause script execution |
| [`when`](./flow.md#when) | End the script when a condition is false |
| [`include`](./flow.md#include) | Run a script file from the device |

### Token memory

Keep values on a token and change them each time it is scanned. See [Token memory](./memory.md).

| Command | Description |
|---------|-------------|
| [`memory.set`](./memory.md#memoryset) | Set a value in the token's memory |
| [`memory.add`](./memory.md#memoryadd) | Add to a number in the token's memory |
| [`memory.clear`](./memory.md#memoryclear) | Remove a value from the token's memory |

### Profiles and playtime

Switch profiles and grant extra playtime. See [Profiles and playtime](./profiles.md).

| Command | Description |
|---------|-------------|
| [`profile`](./profiles.md#profile) | Switch to a device profile |
| [`profile.clear`](./profiles.md#profileclear) | Return to the shared profile |
| [`playtime.extend`](./profiles.md#playtimeextend) | Grant extra playtime with an administrator's card |

### HTTP

Send web requests. See [HTTP](./http.md).

| Command | Description |
|---------|-------------|
| [`http.get`](./http.md#httpget) | Make an HTTP GET request |
| [`http.post`](./http.md#httppost) | Make an HTTP POST request |

### MiSTer

Commands that only work on MiSTer. See [MiSTer](./mister.md).

| Command | Description |
|---------|-------------|
| [`mister.ini`](./mister.md#misterini) | Load MiSTer ini file |
| [`mister.core`](./mister.md#mistercore) | Launch MiSTer core |
| [`mister.script`](./mister.md#misterscript) | Run MiSTer script |
| [`mister.mgl`](./mister.md#mistermgl) | Execute MGL content |
| [`mister.wallpaper`](./mister.md#misterwallpaper) | Set or unset MiSTer menu wallpaper |

### Utilities

Log a message, run a program on the device, or write a token. See [Utilities](./utilities.md).

| Command | Description |
|---------|-------------|
| [`echo`](./utilities.md#echo) | Log a message |
| [`execute`](./utilities.md#execute) | Run a host command |
| [`write`](./utilities.md#write) | Write ZapScript to the next token scanned |

## Syntax

The syntax of ZapScript is designed to be human-readable and writeable, with minimal complexity and focused on fitting as much information as possible on the limited storage available on NFC tags and QR codes.

See [Syntax](./syntax.md) for a detailed explanation of all the different parts of ZapScript syntax, [Expressions](./syntax.md#expressions) for dynamic values, and [Zap Links](./zap-links.md) for scripts hosted at a URL.

## Examples

### Launch a game

```zapscript
@Genesis/Sonic the Hedgehog
```

### Launch a game with a delay

```zapscript
**delay:1000||@SNES/Super Mario World
```

### Send an HTTP request and launch a random game

```zapscript
**http.get:https://api.example.com/hello||**launch.random:Genesis
```

### Launch different content based on platform

```zapscript
@Genesis/Sonic the Hedgehog?when=[[platform == "mister"]]||@SNES/Super Mario World?when=[[platform != "mister"]]
```

### Use expressions for dynamic paths

```zapscript
SNES/games-[[platform]]/Super Mario World.sfc
```
