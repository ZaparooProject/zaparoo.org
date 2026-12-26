---
sidebar_position: 4
description: "Use Zaparoo play controls to protect active sessions, stage disruptive scans, and enforce playtime limits."
keywords: [zaparoo play controls, zaparoo launch guard, zaparoo playtime limits, game time limit, staged token]
---

# Play Controls

Play controls help manage what happens while media is active. Use them to prevent accidental game switches, require confirmation before changing games, or limit how long games can be played.

Use these for parental limits, shared arcade cabinets, events, kiosks, or any setup where scans should be more deliberate.

## Setup in the Zaparoo App

Open the [Zaparoo App](../app/index.md) or [Web UI](../app/web.md), then go to **Settings > Play Controls**.

From there you can configure:

- **Launch guard**: stage disruptive scans instead of launching them immediately.
- **Playtime limits**: set daily and per-session play limits. The [launch limit](#launch-limit) and [time bank](#time-bank) are set in the config file or, for one person, in their [profile](./profiles.md#profile-playtime-limits).

Changes made through the App apply without restarting Core.

## Launch guard

Launch guard protects the active game session from accidental token scans. When enabled, tokens scanned while media is playing are staged first. A second deliberate action is required before Zaparoo switches games.

Launch guard only activates when media is currently playing. If nothing is playing, tokens launch as normal.

Not every token is staged. Launch guard checks the token's [ZapScript](../zapscript/index.md), including any mapped script, and only stages scans that would disrupt the active session. Media launches, `playlist.*`, and `stop` are staged. Utility commands like `input.keyboard`, `http.get`, and `input.coinp1` pass through immediately. If Core can't parse the script, it stages the scan instead of passing it through.

### Staging flow

When a disrupting token is staged:

1. A pending sound plays and a [`tokens.staged`](../core/api/notifications.md#tokensstaged) notification is sent with the token details.
2. The timeout timer starts. If no confirmation arrives before it expires, the staged token is dropped.
3. If a delay is configured, re-tap confirmation is blocked until the delay expires. When the delay expires, a ready sound plays and a [`tokens.staged.ready`](../core/api/notifications.md#tokensstagedready) notification is sent.

If a different disrupting token is scanned while one is already staged, it replaces the staged token and the timers restart.

### Confirming a staged token

Once the delay has passed, re-tap the same card to confirm and launch it. Tapping a different card replaces the staged token instead.

The API [`confirm`](../core/api/methods.md#confirm) method also confirms and launches the staged token. It bypasses the delay for physical buttons and automation.

Setting `require_confirm = true` disables re-tap confirmation. The staged token can only be launched through the API `confirm` method.

## Playtime limits

Playtime limits track how long games are played. You can set a daily limit, a per-session limit, a [launch limit](#launch-limit), and a [time bank](#time-bank), alone or together. Core sends warnings before time runs out, stops active media when a limit is reached, and blocks new launches until the limit resets. [Device profiles](./profiles.md#profile-playtime-limits) can give each person separate limit overrides and usage totals.

### Sessions

A session is a continuous period of gaming. Playtime accumulates across multiple games within the same session.

A session has three states:

1. **Active**: A game is running and time is being tracked.
2. **Cooldown**: The game stopped, but cumulative time is preserved for the `session_reset` duration. Starting another game continues the same session.
3. **Reset**: The cooldown expired and cumulative time is cleared. The next game starts a new session.

Example session under the limit:

```text
12:00 - Launch Mario Kart (session starts, Active)
12:30 - Stop Mario Kart (Cooldown begins, cumulative: 30m)
12:35 - Launch Sonic (session continues, cumulative: 30m)
13:00 - Stop Sonic (Cooldown begins, cumulative: 55m)
13:25 - Cooldown expires (session resets to 0)
13:30 - Launch Zelda (new session starts)
```

When a session limit is reached, the cooldown becomes the enforced break before the next session.

```text
12:00 - Launch game (session starts)
13:00 - Session limit reached, game stopped (cumulative: 1h)
13:05 - Try to launch another game: blocked
13:20 - Cooldown expires (session resets to 0)
13:21 - Launch game: allowed
```

Daily limits reset at midnight in the local timezone. The total includes all sessions from the current calendar day.

If less than 1 minute remains, the launch is blocked entirely.

### Launch limit

A launch limit sets how many games can be started each day, however long each one lasts. Once they're used up, new launches are blocked until midnight.

```toml
[playtime.limits]
enabled = true
launches = 3
```

Restarting the same game straight after itself doesn't use another launch, and neither does a launch that fails or background music.

### Time bank

A time bank is a balance of play time that carries over between days. Playing takes time off it, and what isn't used today is still there tomorrow. When it runs out, the game stops, and new launches are blocked until more time is added.

Time goes in through a daily deposit, [extension cards](#extend-a-session), or both. This bank gets 30 minutes a day and holds up to 5 hours:

```toml
[playtime.limits]
enabled = true
bank = true
bank_deposit = "30m"
bank_max = "5h"
```

Leave out `bank_deposit` and the bank starts empty and only fills from cards, so play time can be handed out as a reward.

Each [profile](./profiles.md#profile-playtime-limits) has its own bank. The shared profile's bank covers all play on the device.

### Extend playtime {#extend-a-session}

An administrator can give someone extra time without stopping the game or changing any limit. Write a card with the [`playtime.extend`](../zapscript/profiles.md#playtimeextend) command, authorized by an administrator profile's switch ID:

```zapscript
**playtime.extend:15m?profile=<admin-switch-id>
```

The time is added to every limit that is set: the current session, today's daily limit, and the time bank. Time in the bank stays there until it's played.

Add `launches` to give extra launches for today, with or without extra time:

```zapscript
**playtime.extend?launches=2&profile=<admin-switch-id>
```

`today` in place of a duration lifts the session limit, launch limit, and time bank until the next local midnight. The daily limit still applies:

```zapscript
**playtime.extend:today?profile=<admin-switch-id>
```

The card grants time to whoever is being limited when it is scanned, never to a chosen person. A card that would change nothing fails, such as one that adds launches when no launch limit is set. Core only accepts the command from a physical reader, on a token that carries nothing else, and only when the switch ID belongs to an [administrator profile](./profiles.md). A single grant is between 1 minute and 24 hours, and a session can accumulate up to 24 hours. Grants survive a Core restart. Extra session time is cleared when the session resets, and extra daily time and launches at midnight.

Admin clients can make the same grant through the [`playtime.extend`](../core/api/methods.md#playtimeextend) API method.

## Online play history

Play history stays local unless you explicitly enable sync under **Settings > Online**. The first sync uploads retained history to your linked Zaparoo Online account. After that, Core syncs when a session starts or ends, refreshes an active session about every five minutes, and runs a catch-up pass about once an hour. Linking an account by itself does not grant consent. Play history sync is free and does not need Warp.

See [Zaparoo Online play history sync](../online/index.md#play-history-sync) for setup, uploaded fields, retention behavior, and how to stop syncing.

## Manual configuration

Both features can be set in `config.toml` instead of the App or TUI. Turn on the launch guard with re-tap confirmation and the default timeout:

```toml
[readers.scan.launch_guard]
enabled = true
```

Limit play to two hours a day in 45-minute sessions with a 20-minute break:

```toml
[playtime.limits]
enabled = true
daily = "2h"
session = "45m"
session_reset = "20m"
```

The [launch guard](../core/config/readers.md#launch-guard-config) and [playtime](../core/config/profiles.md#playtime) config references list every key, including `timeout`, `delay`, `require_confirm`, and `warnings`.

## API and notifications

- [`confirm`](../core/api/methods.md#confirm) launches the currently staged token and bypasses launch guard delay.
- [`settings.playtime.limits.update`](../core/api/methods.md#settingsplaytimelimitsupdate) changes playtime limits at runtime.
- [`playtime.extend`](../core/api/methods.md#playtimeextend) grants extra time or launches, and [`playtime.extended`](../core/api/notifications.md#playtimeextended) reports a grant.
- [`tokens.staged`](../core/api/notifications.md#tokensstaged) reports a staged token.
- [`tokens.staged.ready`](../core/api/notifications.md#tokensstagedready) reports that re-tap confirmation is ready.

Disabling playtime limits resets the current session and clears cooldown timers. Daily usage history is kept. Re-enabling starts a fresh session, but daily usage from history still counts toward the daily limit.

Playtime history is kept locally for 365 days by default. Change [`playtime.retention`](../core/config/profiles.md#retention) to keep fewer days or set it to `0` to keep all history. When online sync is enabled and linked, cleanup waits for a session to be acknowledged before removing its local copy.

## Platform support

Playtime tracking works on supported platforms, but accuracy depends on how well Core can detect when media starts and stops. MiSTer and Batocera currently have the most accurate game detection. Other platforms are still improving.

On MiSTer, game tracking requires `recents=1` and `log_file_entry=1` in `MiSTer.ini`. Without them, games launched from the MiSTer menu are not detected. See [MiSTer game tracking](../platforms/mister/index.md#game-tracking).

## Troubleshooting

### Launch guard does not stage scans

1. Check that `[readers.scan.launch_guard] enabled = true` is set.
2. Check that media is already playing. Launch guard does not stage scans from the menu.
3. Check whether the scanned token only runs utility commands. Utility commands pass through by design.

### Playtime limits not enforcing

1. Check that `[playtime.limits] enabled = true` is set.
2. Check that daily/session values are valid duration strings.
3. Restart Core after manual config edits, or use the App to apply changes immediately.
4. Enable debug logging to see limit check messages.

### Warnings not appearing

1. Check the [`warnings`](../core/config/profiles.md#warnings) array.
2. Make sure [audio feedback](../core/config/media.md#scan_feedback) is enabled.
3. Check the Zaparoo App is connected to receive notifications.

### Session not resetting

Check [`session_reset`](../core/config/profiles.md#session_reset). If it is set to `"0"`, sessions never reset automatically.
