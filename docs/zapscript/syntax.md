---
sidebar_position: 1
description: "ZapScript syntax reference: the format, structure, and rules for writing ZapScript commands on Zaparoo tokens."
keywords: [zapscript syntax, zapscript format, zaparoo token syntax, zapscript reference]
---

# Syntax

A ZapScript script is a flat list of commands that run in sequence:

```zapscript
@Genesis/Sonic the Hedgehog?launcher=LLAPIMegaDrive||**delay:500||**echo:Hello World
```

This example showcases most of the supported ZapScript syntax and would:

- Look up Sonic the Hedgehog in the Genesis library and launch it with the `LLAPIMegaDrive` launcher.
- Sleep for half a second, pausing the entire rest of the script until complete.
- Echo the text `Hello World` to the Zaparoo Core log file.

If a command results in an error, Core will stop processing the rest of the script.

## Basics

- Commands are separated by: `||`
- Command names start with: `**`
- Command arguments start with `:` immediately after the name. Optional for some commands.
- Multiple command arguments are separated by: `,`

Whitespace outside of arguments is ignored, though it's rare to add any to a script.

### Auto launch

Because launching media is such an essential part of ZapScript, the `launch` command has special handling built in. If a command section does not start with a `**` it is assumed to be an argument to the `launch` command and parsed in Auto Launch mode.

For example, the script `Genesis/Some Game.md` would be parsed internally as: `**launch:"Genesis/Some Game.md"`

The `,` character does not need to be escaped in Auto Launch mode, since the path is automatically quoted.

Advanced arguments are allowed in Auto Launch mode, so the `?` character should be escaped or quoted. Advanced argument parsing has a stricter syntax and will fall back on treating the string as an argument, so most unescaped `?` characters should pass through as part of the argument.

### Media title syntax

ZapScript also supports a special syntax for launching media by title lookup. If a command section starts with `@` or contains a `/` separator without a file extension, it's parsed as a media title lookup.

For example: `@SNES/Super Mario World` would search for a game titled "Super Mario World" in the SNES system.

See the [launch command documentation](./launch.md#launchtitle) for full details on media title syntax and inline tag filtering.

## Commands

A command is run by writing `**`, a command name, and optionally some arguments.

Using advanced arguments:

```zapscript
**launch.random:SNES?launcher=LLAPISNES
```

Using multiple positional arguments:

```zapscript
**launch.random:genesis,snes,nes
```

No arguments:

```zapscript
**stop
```

All argument values are automatically trimmed, so any whitespace before or after the value will be removed before being run. An argument should be quoted if this behavior isn't wanted.

### Positional arguments

Commands may have one or more positional arguments, which are separated by a `,` character. Positional arguments begin with a `:` character immediately after the command name.

Arguments containing `,` or `?` must be escaped or quoted so they are not treated as new arguments.

### Advanced arguments

Commands can also have advanced arguments which start with a `?` and are then defined using a key value pair similar to a URL, using `=` to separate a key with its value, and `&` to separate multiple advanced arguments.

Multiple advanced arguments:

```zapscript
**example:arg1?adv_arg1=foo&adv_arg2=bar
```

If an argument contains a `&` character, it must be escaped or quoted so it is not treated as a new advanced argument.

## Escaping characters

All arguments support escaping individual characters using the `^` character.

An example of escaping `,`:

```zapscript
**http.post:https://example.com/log,text/plain,Hello^, World
```

Which would correctly send `Hello, World` as the body, because the escaped `,` doesn't start a new argument.

Or for a URL:

```zapscript
**http.get:http://google.com/^?q=testing
```

Which would avoid the `?` in the URL being treated as the start of an advanced argument.

All characters are accepted as escapable even if they don't do anything as part of the syntax:

```zapscript
**delay:^1^0^0^0
```

Would resolve as `1000` for the argument.

Some special characters may be inserted using escape sequences:

- `^n` for a newline character.
- `^t` for a tab character.
- `^r` for a carriage return character.

Keep in mind these will still be trimmed at runtime if they're at the start or end of an argument, so you must quote them if you want to preserve them.

## Quoting arguments

Arguments can also be quoted if (and only if) the first character in an argument is either a `"` or a `'` character.

Using quotes instead of escaping:

```zapscript
**http.get:"http://google.com/?q=testing"
```

Or:

```zapscript
**http.get:'http://google.com/?q=testing'
```

Both quote styles behave the same. Use whichever one makes the argument easier to read.

If you need to use a quote character at the start of an argument, you can escape it.

Escape sequences are supported in quoted arguments as well, so you can use `^n`, `^t` and `^r` inside a quoted argument or escape the quote itself. Expressions are also supported in quoted arguments.

## Traits

Traits are flags about the token itself rather than commands to run. Write them as their own `||`-separated part of the script, prefixed with `#`. They can go anywhere in the script and apply to the whole token, but putting them first keeps them easy to spot:

```zapscript
#hold||@SNES/Super Metroid
```

A bare trait means `true`, so `#hold` and `#hold=true` are the same, and `#hold=false` is the same as `#tap`. Keys are case-insensitive.

Core currently understands two traits, which override the [scan mode](../core/config/readers.md#scan-mode) for that token only:

| Trait   | Effect                                                                              |
| ------- | ----------------------------------------------------------------------------------- |
| `#tap`  | Removing the token leaves the media running, even on a reader in hold mode.          |
| `#hold` | Removing the token exits the media after `exit_delay`, even on a reader in tap mode. |

A playlist keeps the mode of the token that started it for every track. A trait Core does not recognize is ignored, so a misspelled `#taap` is silently not an override.

The [Zaparoo App](../app/index.md#local-media) reads two more traits, `#app` and `#device`, which choose whether a media token plays in the app or on Core.

## When condition

All commands support an advanced argument called `when` which allows for basic conditional control of running a command. See the [Expressions](#expressions) section for how to use this.

If the `when` advanced argument of a command resolves to either `true` or `yes` at runtime, the command will be run as usual. If not, the command will be silently skipped and Core will move to the next command in sequence.

To stop the rest of the script instead of skipping one command, use the [`when`](./flow.md#when) command.

A script that launches a game with the LLAPI core on MiSTer and the default launcher everywhere else:

```zapscript
@NES/Super Mario Bros.?when=[[platform == "mister"]]&launcher=LLAPINES||@NES/Super Mario Bros.?when=[[platform != "mister"]]
```

## Expressions

ZapScript arguments support inline expressions using the [expr library](https://expr-lang.org/). If a `[[` is encountered with a matching `]]` at any point in an argument, it will be treated as an expression. The contents of an expression don't need to be escaped if they contain special characters, similar to how quoting works.

At runtime, when Core sees an expression string in an argument, it will be sent through to the expr library to be evaluated and the result will be injected back into the argument as a string.

Dynamic launch path using the device's platform:

```zapscript
SNES/some/path/[[platform]]/file.bin
```

This may resolve as `SNES/some/path/mister/file.bin`.

Launching a different game depending on the time:

```zapscript
Genesis/hour [[now().Hour()]]/game.md
```

This may resolve as `Genesis/hour 9/game.md`.

Running a game only on Linux:

```zapscript
DOS/game.iso?when=[[device.os == "linux"]]
```

An expression can be placed anywhere in an argument or as the entire argument. Multiple expressions can also be put in a single argument.

Expression start/end markers may be escaped if you need to use literal `[[` or `]]` in an argument.

The return value of an expression may only be a simple type and will be converted to a string. Returning things like lists and objects is not supported and will cause an error.

Make sure to check the [expr documentation](https://expr-lang.org/docs/language-definition) for more information and options.

### Expression environment

Expressions have access to a set of environment variables:

- `platform`: the platform which Core is currently running on. E.g. `batocera`
- `version`: the current running version of Core, for example `2.16.1`
- `scan_mode`: scan mode of the reader that scanned the token. E.g. `tap` or `hold`
- `device`: object with information about the device running Core.
  - `hostname`: hostname of the host device. E.g. `mister`
  - `os`: OS of the host device. E.g. `linux`, `windows` or `darwin` (Mac)
  - `arch`: architecture of the host device. E.g. `arm` or `amd64`
- `last_scanned`: object with information about the last scanned token, if any.
  - `id`: ID/UID of the token.
  - `value`: value/text contents of the token.
  - `data`: raw binary data of the token as a hex string.
  - `traits`: what the reader identified about a [toy figure](../tokens/nfc-toys/index.md#toy-traits), such as `last_scanned.traits.character`.
- `media_playing`: returns true if media is currently playing. E.g. `true` or `false`
- `media_ready`: returns true if active media is considered ready for controls or raw input. E.g. `true` or `false`
- `active_media`: object with information about the active media.
  - `launcher_id`: ID of the launcher which launched the media, if available.
  - `system_id`: ID of the media's system.
  - `system_name`: human-readable name of the system.
  - `path`: path to the media file. This can be used to launch the media.
  - `name`: name of the media.
- `scanned`: object with information about the token currently being scanned. Only available in the `on_scan` hook.
  - `id`: ID/UID of the token.
  - `value`: value/text contents of the token.
  - `data`: raw binary data of the token as a hex string.
  - `traits`: same as `last_scanned.traits`.
- `memory`: the values the scanned token keeps in its [memory](./memory.md), such as `memory.plays`. A key the token doesn't have is empty.
- `now`: the current time as a number of Unix seconds, for comparing against a time stored in memory. The `now()` function returns it as a date.
- `launching`: object with information about the media being launched. Only available in the `before_media_start` hook.
  - `launcher_id`: ID of the launcher launching the media.
  - `system_id`: ID of the media's system.
  - `path`: path to the media file.
- `client`: object with information about the client that connected or disconnected. Only available in the [client hooks](../automation/hooks.md#client-hooks).
  - `name`: name the client gave itself.
  - `version`: version the client gave itself.
  - `local`: `true` if the client is on the same device as Core.
- `hook`: object with information about the current [hook](../automation/hooks.md), when a script is running from a hook.
  - `name`: name of the current hook, such as `on_scan`, `on_boot`, or `on_ready`.
  - `first_boot_start`: `true` if this Core start is the first service start for the current OS boot.

Objects can be accessed with a `.`, for example `device.os` or `last_scanned.id`. Empty values will return an empty string, so if a token was never scanned, `last_scanned.value` would return an empty string.

The expression environment is resolved and set once before the running of each command. That means if you have multiple expressions set throughout a single command's arguments, they will all reference the same static environment values. Once Core moves to the next command, the values will be recalculated.

There is no guarantee that a command will update environment variables before the next command. For example, if a command launches media and the next command references the `active_media` variable, it may or may not have updated by the time the proceeding command's environment is calculated. In this case you should also use the `delay` command to give some time to process fully.

## JSON arguments

If an argument starts with a `{` character, it will be specially parsed and validated as a JSON object until the matching `}` end character. This is used by [playlist commands](../play/playlists.md#inline-json) for inline playlist definitions.

## Deprecated commands

These older command names are kept for compatibility. New scripts should use the current names.

| Deprecated  | Use Instead                                           |
| ----------- | ----------------------------------------------------- |
| `key`       | [`input.keyboard`](./input.md#inputkeyboard)          |
| `input.key` | [`input.keyboard`](./input.md#inputkeyboard)          |
| `coinp1`    | [`input.coinp1`](./input.md#inputcoinp1--inputcoinp2--inputcoinp3--inputcoinp4) |
| `coinp2`    | [`input.coinp2`](./input.md#inputcoinp1--inputcoinp2--inputcoinp3--inputcoinp4) |
| `random`    | [`launch.random`](./launch.md#launchrandom)           |
| `shell`     | [`execute`](./utilities.md#execute)                   |
| `command`   | [`execute`](./utilities.md#execute)                   |
| `system`    | [`launch.system`](./launch.md#launchsystem)           |
| `get`       | [`http.get`](./http.md#httpget)                       |
| `ini`       | [`mister.ini`](./mister.md#misterini)                 |
