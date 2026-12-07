---
sidebar_position: 7
description: "Give a Zaparoo token its own memory with ZapScript: store values on the token, read them in expressions, and change them each time it is scanned."
keywords: [zapscript token memory, zapscript card memory, zapscript memory.set, zapscript memory.add, zaparoo card counter, zaparoo credits card, nfc coin card]
---

# Token Memory

A token can keep its own values and change them when it's scanned. Its script reads them, decides what to do, and updates them, and Core writes the new values back to the same token. The values travel with the token, so it behaves the same on any device.

That's enough to build tokens that count their plays, work once a day, step through a list of systems, flip something on and off, or [run out of credits](#credits).

Token memory needs a reader that can write to the token it scanned: one using the `pn532`, libnfc, or `ccid` [driver](../readers/drivers.md). On other readers a script can read its token's values but not change them.

## Storing values

Memory is the last `||` part of the token's ZapScript. Each value is a `$key=value` pair, with spaces between pairs:

```zapscript
@SNES/Super Metroid||$plays=0 $owner="Callan B"
```

A value can be a whole number, a decimal number, `true` or `false`, text, or a list such as `["SNES","Genesis"]`. Quote text that has spaces or special characters, the same way as [quoted arguments](./syntax.md#quoting-arguments).

Write the token like any other, with its starting values included. To reset a token, write it again.

## Reading values

[Expressions](./syntax.md#expressions) read a value as `memory.<key>`, anywhere an expression works: in a command's arguments, in a [`when` argument](./syntax.md#when-condition), or in the [`when` command](./flow.md#when).

```zapscript
**echo:[[memory.owner]] has played [[memory.plays]] times||$owner="Callan B" $plays=3
```

A key the token doesn't have reads as empty. Give it a fallback with `??`, as in `[[memory.plays ?? 0]]`.

For values that depend on time, `now` is the current time as a number of seconds, which is the form memory can store and subtract. The older `now()` function returns a date instead, for things like `[[now().Hour()]]`.

## Changing values

### memory.set

Sets a value, adding the key if the token doesn't have it yet. The value can be an expression.

```zapscript
**memory.set:<key>=<value>
```

```zapscript
**memory.set:owner="Callan B"
```

### memory.add

Adds a number to a value. Use a negative number to subtract. The key must already be on the token and hold a number.

```zapscript
**memory.add:<key>,<number>
```

```zapscript
**memory.add:plays,1
```

### memory.clear

Removes a key from the token. Clearing a key the token doesn't have is not an error.

```zapscript
**memory.clear:<key>
```

## Examples

Count how many times a token has launched its game:

```zapscript
**memory.add:plays,1||@SNES/Super Metroid||$plays=0
```

Launch a game at most five times, then do nothing:

```zapscript
**when:[[memory.plays < 5]]||**memory.add:plays,1||@SNES/Super Metroid||$plays=0
```

Launch a random SNES game at most once a day:

```zapscript
**when:[[now - memory.last > 86400]]||**memory.set:last=[[now]]||**launch.random:SNES||$last=0
```

Step through a list, launching a random game from the next system on each scan:

```zapscript
**launch.random:[[get(memory.systems, memory.next)]]||**memory.set:next=[[(memory.next + 1) % len(memory.systems)]]||$systems=["SNES","Genesis","PSX"] $next=0
```

Flip between two states, sending a different request each scan:

```zapscript
**memory.set:on=[[!memory.on]]||**http.get:http://lights.local/[[memory.on ? "on" : "off"]]||$on=false
```

Only launch on the third scan and after:

```zapscript
**memory.add:scans,1||**when:[[memory.scans >= 3]]||@SNES/Star Fox||$scans=0
```

## Credits

Spending one from a counter and refusing at zero is common enough to have a shorthand. Add `?credits` to any command and it costs one from the token's `credits` value:

```zapscript
**input.coinp1?credits||$credits=10
```

Each scan takes one credit and writes the new count to the token before the command runs. At 0, the scan fails with "no credits left" and the command doesn't run.

It does the same job as this script, except that a token with no credits left fails with the fail sound instead of ending quietly:

```zapscript
**when:[[memory.credits > 0]]||**memory.add:credits,-1||**input.coinp1||$credits=10
```

## Limits

Memory can only be changed by the script written on a token, scanned on a reader that can write to it. The memory commands and `?credits` fail in:

- a [hook](../automation/hooks.md), which also can't read the scanned token's values
- a script that comes from a [mapping](../library/mappings.md)
- a script that wasn't scanned from a reader, such as one run from the Zaparoo App, the API, or a playlist
- a script you don't control, such as a [Zap Link](./zap-links.md) that isn't your own

Core writes changed values to the token before the first command that does something, such as a launch or an input, and again when the script ends. If the write fails, for example because the token was lifted too soon, the scan fails and the rest of the script doesn't run. In tap mode, keep the token on the reader until you hear the scan sound.

The token needs room for the script with its new values. A change that makes it too big for the token fails.
