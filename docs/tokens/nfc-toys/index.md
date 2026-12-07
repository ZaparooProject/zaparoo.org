---
title: "Launch Games with Amiibo and Other NFC Toys"
sidebar_label: "NFC Toys"
description: "Use NFC toys as Zaparoo tokens: launch games with Amiibo, Skylanders, Disney Infinity, and LEGO Dimensions figures by UID or by character."
keywords: [zaparoo nfc toys, amiibo zaparoo, skylanders zaparoo, disney infinity zaparoo, lego dimensions zaparoo, nfc figure game launcher]
---

# NFC Toys

NFC toys like Amiibo, Skylanders, Disney Infinity, and LEGO Dimensions figures work as Zaparoo tokens. Their chips are locked or hold game data Zaparoo can't use, so instead of writing to them you link them to a game or [ZapScript](../../zapscript/index.md) with a [mapping](../../library/mappings.md).

There are two ways to map a toy:

- **By UID.** Every physical figure has its own unique ID (UID), so a UID mapping covers one figure. This works with any reader.
- **By traits.** Some readers can tell which figure was scanned, such as an Amiibo of Mario, so one mapping can cover every figure of a character or series. See [Map toys by character or series](#map-toys-by-character-or-series).

## Supported toys

| Toy line | Chip | Phone support for mapping |
| -------- | ---- | ------------------------- |
| [Amiibo](#amiibo) | NTAG215 | iPhone and Android |
| [Skylanders](#skylanders) | MIFARE Classic 1K | Android only |
| [Disney Infinity](#disney-infinity) | MIFARE Mini | Android only |
| [LEGO Dimensions](#lego-dimensions) | NTAG213 | iPhone and Android |

Any NFC reader that Zaparoo supports can scan these toys by UID. See [readers](../../readers/index.md).

### Amiibo

Nintendo Amiibo figures and cards use [NTAG215](../nfc/index.md#ntag-types) chips. Zaparoo can read them, but Nintendo locks the writable pages at manufacture, so they are read-only.

### Skylanders

Skylanders figures use [MIFARE Classic 1K](../nfc/mifare.md) chips. The data on them is encrypted and specific to the Skylanders game, so Zaparoo can't write to them. iPhones can't read MIFARE Classic, so use an Android phone or a reader connected to Core to get the UID.

### Disney Infinity

Disney Infinity figures use [MIFARE](../nfc/mifare.md) Mini chips with game-specific data, so Zaparoo can't write to them. The same iPhone limitation as Skylanders applies.

### LEGO Dimensions

LEGO Dimensions character and vehicle tags use [NTAG213](../nfc/index.md#ntag-types) chips. Their data is encrypted and game-specific, so they are treated as read-only.

## Map a toy in the Zaparoo App

1. Go to **Create > Mappings** and tap **New mapping**.
2. Leave **Token field** set to **ID**, tap **NFC**, and hold the figure to your phone. Its UID fills the **Pattern** field.
3. Enter ZapScript, or tap **Command** to pick a game.
4. Tap **Save**.

The mapping syncs to your connected Zaparoo device. The next time that figure is scanned on your reader, it runs the assigned script.

If your phone can't read the toy (iPhone with Skylanders or Disney Infinity), scan the figure on a reader connected to Core instead. The UID appears in the Zaparoo App's scan history and in Core's logs, and you can create the mapping from there.

## Map a toy with a mapping file

You can also create mappings manually by adding a `.toml` file to Zaparoo Core's `mappings` folder. See the [mappings documentation](../../library/mappings.md) for file locations and matching rules.

```toml
[[mappings.entry]]
token_key = 'id'
match_pattern = '04a23bc1d45e80'
zapscript = '@SNES/Super Mario Kart'
```

Replace the UID with the one Core reports for your figure, from its logs or the App's scan history. Core matches UIDs in either case, with or without colons.

## Map toys by character or series

Readers using the `pn532`, libnfc, or `ccid` [drivers](../../readers/drivers.md) identify the figure when they scan one of these toys, and add what it is to the token as traits. A mapping with `token_key = 'traits'` can then match every figure of a character or series, so you don't have to map each figure's UID.

This mapping launches Super Smash Bros. for any Super Smash Bros. series Amiibo:

```toml
[[mappings.entry]]
token_key = 'traits'
match_pattern = '#toy=amiibo #series="Super Smash Bros."'
zapscript = '@N64/Super Smash Bros.'
```

And this one launches Spyro for any Skylanders figure of Spyro:

```toml
[[mappings.entry]]
token_key = 'traits'
match_pattern = '#character=spyro'
zapscript = '@PSX/Spyro the Dragon'
```

A UID mapping for one figure wins over a traits mapping, so you can map a whole series and still give a single figure its own game. See [Match a toy figure by its traits](../../library/mappings.md#match-a-toy-figure-by-its-traits) for the matching rules.

### Toy traits

Every identified figure carries `toy` and its ID trait. Most of the others come from a table of figure names built into Core, so a figure missing from that table carries few traits beyond those two.

| Trait | Toy lines | Value |
| ----- | --------- | ----- |
| `toy` | All | `amiibo`, `skylanders`, `disney_infinity`, or `lego_dimensions` |
| `name` | All | The figure's full name, such as `Isabelle - Winter` |
| `character` | All | The character, without the variant |
| `type` | All | The kind of figure, such as `Figure`, `Card`, or `Vehicle` |
| `game_series` | Amiibo | The character's franchise |
| `series` | Amiibo, Disney Infinity | The product line or franchise |
| `game` | Skylanders | The game the figure was released for |
| `element` | Skylanders | The figure's element |
| `variant` | Amiibo, Skylanders | The variant number stored on the figure |
| `amiibo_id` | Amiibo | The figure's 16-digit hex ID |
| `skylander_id` | Skylanders | The figure's toy ID number |
| `dimensions_id` | LEGO Dimensions | The character or vehicle ID number |
| `infinity_id` | Disney Infinity | The figure number |

To see a figure's traits, scan it and find the `new token scanned` line in Core's [log](../../core/tui.md#logs). [Expressions](../../zapscript/syntax.md#expressions) can also read them as `scanned.traits` and `last_scanned.traits`, for example `last_scanned.traits.character`.

## Troubleshooting

**The UID my phone shows doesn't match the UID in Core's logs.** Use the value from the App's scan history or Core's logs for the mapping, since that is what Core matches against.

**The figure scans but nothing launches.** Check that a mapping exists for that exact UID and that the ZapScript in it works when written to a normal tag. See [mappings](../../library/mappings.md#matching-fields).

**My iPhone won't read the figure.** iPhones can't read MIFARE Classic chips, which Skylanders and Disney Infinity use. Scan the figure on a reader connected to Core to get its UID.
