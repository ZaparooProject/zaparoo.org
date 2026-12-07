---
sidebar_position: 6
description: "Keep emulated arcade player cards, such as Initial D and Mario Kart Arcade GP save cards, on Zaparoo NFC cards and take them between machines."
keywords: [zaparoo arcade cards, initial d card nfc, mario kart arcade gp card, flycast card emulation, triforce card, neo geo memory card mister]
---

# Arcade Cards

Some arcade games saved your progress to a card you carried between cabinets, such as the magnetic cards in Initial D or Mario Kart Arcade GP. Emulators keep that card as a file on the device. If you play those games in an emulator, arcade cards let Zaparoo store the card on your NFC card instead, so your save travels with the card you launch the game from.

Arcade cards use [token memory](../zapscript/memory.md), so they need a reader that can write to the card it just scanned: one using the `pn532`, libnfc, or `ccid` [driver](../readers/drivers.md).

## Supported games and emulators

| Platform | Emulators |
| -------- | --------- |
| [Batocera](../platforms/batocera/index.md), [Knulli](../platforms/handhelds/knulli.md) | Flycast (libretro core and standalone), Dolphin for Triforce, Lindbergh |
| [Linux](../platforms/linux/index.md), [Windows](../platforms/windows/index.md) | Flycast, Dolphin for Triforce, MAME for PGM2 |
| [SteamOS](../platforms/steamos/index.md), [Bazzite](../platforms/bazzite.mdx), [ChimeraOS](../platforms/chimeraos.mdx) | Flycast, Dolphin for Triforce |
| [MiSTer](../platforms/mister/index.md) | Neo Geo core |

Supported games:

- **NAOMI:** Initial D Arcade Stage 1 to 3, Derby Owners Club, Derby Owners Club World Edition, Derby Owners Club II, Club Kart, and the Japanese releases of Virtua Fighter 4, Evolution, and Final Tuned
- **Triforce:** F-Zero AX, Mario Kart Arcade GP 1 and 2, Virtua Striker 4 and Ver.2006, and Gekitou Pro Yakyuu
- **Lindbergh:** Initial D Arcade Stage 4 and 5 and their Export versions, Virtua Tennis 3, and R-Tuned
- **PGM2:** Oriental Legend 2, Knights of Valour 2 New Legend, Knights of Valour 3, DoDonPachi Dai-Ou-Jou Tamashii, The King of Fighters '98: Ultimate Match HERO, and Bubu Car
- **Neo Geo:** the memory card, which every Neo Geo game shares

## Make an arcade card

Add `$card=""` to the end of a game's launch card. The empty value is a new, blank arcade card:

```zapscript
@NAOMI/Initial D Arcade Stage||$card=""
```

Write it to an NFC card and scan it. Core puts the arcade card in place before the game starts, and the game creates your save on it the same way it would on a new card at a cabinet.

## Saving

While the game runs, Core watches its card file and copies each change back to your NFC card:

- In [hold mode](../core/config/readers.md#scan-mode), with the card still on the reader, the save is written straight away.
- Otherwise, the save waits for the next time you scan the card. Scanning it while the game is running only saves. Scanning it with nothing running saves, then launches the game as usual.

Core also keeps the latest copy of every arcade card on the device, so a save is not lost if the card wasn't scanned again before the device shut down. If a game is cut off by a crash or power cut, Core saves the card and tidies up the next time it starts.

When the game ends, Core puts back the card files the emulator had before, so your own card files are left as they were. On MiSTer, only the memory card part of the Neo Geo save is swapped. The backup RAM, which holds high scores, stays shared.

## Insert a card during a game

A card holding only an arcade card, with no launch command, is a player card:

```zapscript
$card=""
```

Scan it while a game with arcade cards is running and Core swaps its card into the game, for example so a second player can use their own card. Then tell the emulator a card was inserted:

- **Flycast:** press the emulator's Insert Card button.
- **MiSTer Neo Geo:** open the OSD and choose **Reload Memory Card**.

A player card scanned with no arcade card game running is refused.

## Cards too large for the NFC card

Some arcade cards hold more data than an NFC card can fit. For those, Core keeps the save on the device and writes a reference to it on the NFC card instead. The card then works on other devices only through [cloud backup](./backups.md#cloud-backup): once a cloud snapshot that includes the save has been uploaded, another device linked to the same account fetches it when the card is scanned.

## Several games on one card

`card` can hold a list, so one NFC card can carry cards for several games. Core uses the one made for the game being launched, or a blank card when there isn't one:

```zapscript
**launch.random:Triforce||$card=["",""]
```

Copies of your arcade cards are part of [device backups](./backups.md).
