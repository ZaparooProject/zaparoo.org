---
sidebar_position: 6
description: "ZapScript script flow commands: pause a script, end it early on a condition, and run a script file kept on the device."
keywords: [zapscript delay, zapscript when, zapscript include, zaparoo script file, zapscript conditional]
---

# Script Flow

These commands shape how a script runs instead of doing something themselves: wait before the next command, end the script early, or pull in a script kept in a file.

## delay

Pauses script execution for a specified duration, or waits until active media is ready when readiness support is available.

### Syntax

```zapscript
**delay:<milliseconds>
**delay:media_ready
```

### Arguments

**`milliseconds`**
The number of milliseconds to pause. Must be an integer.

**`media_ready`**
Wait until active media is considered ready for controls or raw input. This is useful after a launch command before sending input or a launcher control.

### Examples

Pause for 500 milliseconds, or half a second:

```zapscript
**delay:500
```

Pause for 10 seconds:

```zapscript
**delay:10000
```

Launch SNES, wait 10 seconds, then press F12:

```zapscript
**launch.system:SNES||**delay:10000||**input.keyboard:{f12}
```

Launch a game, wait for media readiness, then press F12:

```zapscript
@SNES/Super Mario World||**delay:media_ready||**input.keyboard:{f12}
```

:::info Blocking Command
This is a blocking command. The entire script pauses until the delay completes. `media_ready` waits have an internal timeout, so scripts do not wait forever if readiness cannot be detected. If the game never starts, or is stopped while the script waits, the rest of the script is skipped.

A new scan that launches media or runs a playlist command also ends a waiting delay and skips the rest of its script. Scans that only run other commands leave it waiting.
:::

---

## when

Ends the script when its argument is false, skipping every command after it. The scan still counts as a success, so there is no fail sound.

### Syntax

```zapscript
**when:<condition>
```

### Arguments

**`condition`** (required)
`true` or `yes` lets the script carry on. Anything else ends it. Most of the time this is an [expression](./syntax.md#expressions).

### Examples

Only launch the game on MiSTer:

```zapscript
**when:[[platform == "mister"]]||@Genesis/Sonic the Hedgehog
```

Only take a screenshot and stop when something is playing:

```zapscript
**when:[[media_playing]]||**screenshot||**stop
```

Launch a game at most five times, using a counter in the token's [memory](./memory.md):

```zapscript
**when:[[memory.plays < 5]]||**memory.add:plays,1||@SNES/Super Metroid||$plays=0
```

The [`when` argument](./syntax.md#when-condition) is the other way to make a script conditional. It goes on one command and skips only that command.

---

## include

Runs the ZapScript in a text file from the `scripts` folder inside the Core data folder, in place of the command. Check the page for your [platform](../platforms/index.mdx) to find the data folder. On MiSTer, it is `/media/fat/zaparoo/scripts`.

Use it to keep a long or shared script on the device and point several cards at it, so changing the file changes every card.

### Syntax

```zapscript
**include:<name>
```

### Arguments

**`name`** (required)
Name of a `.txt` file in the `scripts` folder. The `.txt` extension is optional, and subfolders work. Paths outside the folder are refused.

### Examples

Run `scripts/party.txt`:

```zapscript
**include:party
```

Run a file in a subfolder, then launch a game:

```zapscript
**include:mister/setup||@SNES/Super Metroid
```

Commands from the file run as if they were written on the card. A file can include other files, but each scan is limited to 16 includes and [Zap Links](./zap-links.md) combined, to stop loops. `include` doesn't work in [launcher controls](../library/custom-launchers.md#controls). Script files are part of [device backups](../play/backups.md).
