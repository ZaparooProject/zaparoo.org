---
sidebar_position: 11
description: "ZapScript utility commands: log a message, run a command on the host device and write ZapScript to the next token scanned."
keywords: [zapscript utilities, zapscript echo, zapscript execute, zaparoo run command, zapscript write, zaparoo write token]
---

# Utilities

These commands log a message, run a program on the host device, and write ZapScript to a token.

## echo

Outputs a message to the Zaparoo Core log file.

### Syntax

```zapscript
**echo:<message>
```

### Arguments

**`message`** (required)
The text to output. Multiple arguments are joined with `, ` and logged at "info" level.

### Examples

Log "Token was scanned" to the Core log file:

```zapscript
**echo:Token was scanned
```

Log the current platform using an expression:

```zapscript
**echo:Platform is [[platform]]
```

---

## execute

Runs a command on the host system.

### Syntax

```zapscript
**execute:<command>
```

### Arguments

**`command`** (required)
The command to run, including any arguments. Arguments are split while respecting double and single quoted strings. The command is executed directly without a shell interpreter, so shell features like pipes, redirection, or command substitution are not supported. The command has a 2-second timeout.

### Examples

Reboot the system:

```zapscript
**execute:reboot
```

Send a desktop notification on Linux systems with `notify-send`:

```zapscript
**execute:notify-send "Game started"
```

:::caution Security Requirement
This command requires explicitly enabling the arguments in the [`allow_execute`](../core/config/zapscript.md#allow_execute) config option. It is always blocked from remote sources (such as a [Zap Link](./zap-links.md), a playlist it opened, or a copy of someone else's deck); scripts sent through the [Zaparoo App](../app/index.md) are checked against `allow_execute` normally.
:::

---

## write

Stages text to be written to the next writable card scanned by a reader.

### Syntax

```zapscript
**write:<text>
```

### Arguments

**`text`** (required)
The text to write to the next scanned writable card. Expressions are evaluated before the write is staged.

### Examples

Write the currently active media path to the next scanned card:

```zapscript
**write:[[active_media.path]]
```

Write a specific launch command to the next scanned card:

```zapscript
**write:@Genesis/Sonic the Hedgehog
```

After scanning a token with `**write:...`, scan the card you want to write within one minute. The source token is ignored, so scanning the setup token again will not overwrite it. The card is not scanned as a token while the write is pending; take it off the reader once the write finishes before scanning it again.

:::info Reader support
This command requires a writable reader that supports targeted writes, such as PN532 or supported libnfc readers.
:::
