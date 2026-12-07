---
sidebar_position: 6
description: Map NFC card UIDs, barcodes, or token text to custom ZapScript commands using Zaparoo mapping files or the Core API.
keywords: [zaparoo mappings, nfc uid mapping, amiibo mapping, barcode mapping zaparoo, zapscript mapping]
---

# Mappings

Mappings let Zaparoo Core run custom [ZapScript](../zapscript/index.md) when a scanned token matches a UID, barcode, stored text, or raw data pattern, or when a toy figure is a particular character. They are useful for read-only tokens, including [barcodes](../tokens/barcodes.md) and NFC toys like [Amiibo](../tokens/nfc-toys/index.md#amiibo), where you cannot write ZapScript directly to the token.

Core can load mappings from local TOML files or from mappings stored in its database through the API. When more than one mapping matches a token, the most specific one wins. See [Multiple mappings](#multiple-mappings).

The [Zaparoo App](../app/index.md) can manage database mappings from **Create > Mappings**. Use the app or API for mappings you want to create, edit, enable, disable, and delete interactively. Use mapping files for bulk lists, hand-authored mappings, or mappings you want to keep outside the Core database.

## Create a mapping from a token

Use this workflow for a read-only NFC toy, locked tag, barcode, optical disc, or any other token you want to associate with media or custom ZapScript:

1. Scan the token.
2. Find its ID on the App's **Zap** screen or the TUI's latest-token display.
3. In the App, open **Create > Mappings**.
4. Create a mapping for that ID, then choose the media or custom ZapScript it should run.
5. Scan the token again to test the mapping.

In [Zaparoo Frontend](../frontend/setup.mdx#readers-and-tokens), open **Settings > Readers > Read a token**, scan the token, and choose **Map to a game**.

Most mappings should match `id`, which is the identifier reported by the reader. Use `value` when you specifically need to match text stored on a writable token, or `data` when an integration requires matching its raw hexadecimal data. See [Matching fields](#matching-fields) for the exact behavior.

Optical-drive mappings also depend on the reader's [`id_source`](../readers/optical-drive.md#choose-the-scanned-id), which selects whether the token ID comes from the disc UUID, label, or both.

## Mapping files

Create mapping files in the `mappings` folder inside the Core data folder. Check the page for your [platform](../platforms/index.mdx) to find that folder. You can organize mappings in subfolders, and each mapping file must use the `.toml` extension.

Each file can contain any number of entries. Every entry starts with `[[mappings.entry]]` and needs at least `match_pattern` and `zapscript`.

```toml
[[mappings.entry]]
match_pattern = '044ed8daed7281'
zapscript = '**launch.random:snes'
```

This example matches the NFC tag UID `044ed8daed7281` and runs `**launch.random:snes` instead of any ZapScript stored on the token.

When adding or changing mapping files, restart Core so the changes are loaded. API clients can also call `mappings.reload` when they need to reload file mappings directly.

## Matching fields

Use `token_key` to choose which token field Core should match. If `token_key` is omitted, Core matches against `id`.

| `token_key` | Matches |
| --- | --- |
| `id` | The token's identifier, such as an NFC UID or barcode contents. |
| `value` | The text stored on the token. |
| `data` | The raw token data as a hexadecimal string. |
| `traits` | What a [toy figure](../tokens/nfc-toys/index.md) is, such as its character or series. See [Match a toy figure by its traits](#match-a-toy-figure-by-its-traits). |

For API-managed mappings, the stored type names are also `id`, `value`, `data`, and `traits`. The API still accepts the older `uid` and `text` names for compatibility, and API responses may return those older names.

## Match patterns

The `match_pattern` value controls how the selected token field is matched.

| Pattern format | Behavior | Example |
| --- | --- | --- |
| Plain text | Exact match. For `id` matches, Core normalizes both values by trimming outer whitespace, converting to lowercase, and removing colons. | `044ed8daed7281` |
| Contains `*` | Partial match. Core removes the `*` characters and checks whether the remaining text appears anywhere in the field. | `978*` matches any ID containing `978`. |
| Wrapped in `/` | Regular expression. Core removes the surrounding slashes before compiling the expression. | `/^GAME-\d{4}$/` |

For `value` and `data` matches, exact and partial matching use the text exactly as stored. Regex patterns are not normalized.

## Examples

### Match an NFC UID

```toml
[[mappings.entry]]
token_key = 'id'
match_pattern = '044ed8daed7281'
zapscript = '**launch.random:snes'
```

UID matching is normalized, so this also matches `04:4E:D8:DA:ED:72:81`.

### Match a barcode

```toml
[[mappings.entry]]
token_key = 'id'
match_pattern = '978*'
zapscript = '**launch.random:all'
```

Because `*` creates a partial match, this matches any barcode ID containing `978`.

### Match stored token text

```toml
[[mappings.entry]]
token_key = 'value'
match_pattern = '*pokemon*'
zapscript = '**launch.random:gbc/*pokemon*'
```

### Match with a regular expression

```toml
[[mappings.entry]]
token_key = 'value'
match_pattern = '/^GAME-\d{4}$/'
zapscript = '**launch.random:SNES?tags=user:favorite'
```

### Match raw token data

```toml
[[mappings.entry]]
token_key = 'data'
match_pattern = '*0327*'
zapscript = '@N64/Super Smash Bros.'
```

Raw data is matched as a hexadecimal string.

### Match a toy figure by its traits

Some readers can tell which [toy figure](../tokens/nfc-toys/index.md) was scanned, such as an Amiibo of Mario, and add that to the token as traits. A `traits` mapping matches by those traits instead of by one figure's UID, so one mapping covers every figure of a character or series.

```toml
[[mappings.entry]]
token_key = 'traits'
match_pattern = '#toy=amiibo #series="Super Smash Bros."'
zapscript = '@N64/Super Smash Bros.'
```

The pattern is written as [ZapScript traits](../zapscript/syntax.md#traits), and a token matches when it has every trait in the pattern:

- Names ignore case, spacing, and punctuation, so `#series=super_smash_bros` also matches `Super Smash Bros.`.
- A list matches any of its values: `#character=[Mario,Luigi]` matches either character.
- ID traits such as `amiibo_id` must match exactly, ignoring case.

The [NFC toys page](../tokens/nfc-toys/index.md#toy-traits) lists the traits for each toy line.

## Multiple mappings

When several database and file mappings match a token, the most specific one wins, whichever kind it is:

1. `id` mappings.
2. `data` mappings.
3. `value` mappings.
4. `traits` mappings. Among these, the one with more traits in its pattern wins, so `#toy=amiibo #character=mario` beats `#toy=amiibo`.

If two matching mappings are equally specific, database mappings win over file mappings, and within each, the one listed first wins. Entries are loaded from `.toml` files in the `mappings` folder and its subfolders, so keep more specific patterns before broader ones when they are in the same file.

Legacy platform mappings, such as MiSTer CSV mappings, are only checked when no database or file mapping matches.

```toml
# NFC tag for SNES games
[[mappings.entry]]
match_pattern = '044ed8daed7281'
zapscript = '**launch.random:snes'

# Barcode for retro gaming
[[mappings.entry]]
token_key = 'id'
match_pattern = '/^[0-9]{13}$/'
zapscript = '**launch.random:all'

# Text value override
[[mappings.entry]]
token_key = 'value'
match_pattern = 'old-script'
zapscript = '@Genesis/Sonic the Hedgehog'
```

## API-managed mappings

Core also exposes API methods for creating, updating, deleting, listing, and reloading mappings. API-managed mappings are stored in the Core database, can be enabled or disabled without restarting Core, and win over file mappings that are equally specific.

| Method | Purpose |
| --- | --- |
| `mappings` | List stored mappings. |
| `mappings.new` | Create a mapping. |
| `mappings.update` | Update a mapping by ID. |
| `mappings.delete` | Delete a mapping by ID. |
| `mappings.reload` | Reload file mappings from disk. |

See the [Core API methods](../core/api/methods.md#mappings) documentation for request parameters and examples.
