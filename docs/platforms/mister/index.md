---
title: "Launch Games with NFC Cards on MiSTer FPGA"
sidebar_label: "MiSTer FPGA"
description: "Install and configure Zaparoo on MiSTer FPGA: the platform where Zaparoo started. Includes NFC reader setup, file paths, and MiSTer-specific ZapScript commands."
keywords: [zaparoo mister fpga, mister nfc, mister fpga nfc reader, zaparoo mister install, nfc mister fpga]
sidebar_position: 1
---

# MiSTer FPGA

MiSTer is fully supported by Zaparoo and is where the project originally started. Zaparoo has several MiSTer-exclusive features because of this, including [MiSTer-specific ZapScript commands](../../zapscript/mister.md).

## Install

1. Install Zaparoo with [Update All](https://github.com/theypsilon/Update_All_MiSTer), where it is a dedicated item in **Tools & Scripts**.
2. Run `zaparoo` from the MiSTer `Scripts` menu. A prompt offers to enable Zaparoo as a startup service.
3. Plug in your reader and write your first token from the [Zaparoo App](/docs/app/#first-run) or the built-in web UI at `http://<mister-ip>:7497/app/`.

Update All can install Zaparoo Core and can also enable [Zaparoo Frontend](../../frontend/) in your `MiSTer.ini` file. Frontend is optional; Core can run in the background with the standard MiSTer menu.

After Core first runs, it also starts early in MiSTer's boot on every later power on; see [start Core earlier](#start-core-earlier).

For manual Core installation, download from the [Downloads page](/downloads/) and copy `zaparoo.sh` to the `Scripts` folder on your SD card.

When Update All installed Core, it also updates it; a `zaparoo.sh` you copied by hand can update itself. See [Core updates](../../core/updates.md). Update All can also install artwork and game manual packs that Core imports with the [mister-docs scraper](../../library/scraping.md#mister-docs).

:::info Upgrading from TapTo?
If you previously had TapTo installed, make sure the old `tapto.sh` is removed from your Scripts folder and that `linux/user-startup.sh` no longer references it. Having both services running simultaneously can cause double-launches and detection conflicts. Zaparoo is a direct replacement. Your existing NFC cards will continue to work.
:::

### Game tracking

Zaparoo can detect games launched outside of Zaparoo, like games started directly from the MiSTer menu. This is needed for [playtime tracking](../../play/play-controls.md#playtime-limits) to work correctly. Enable the `recents` and `log_file_entry` settings in MiSTer's configuration for the most accurate tracking.

To enable them:

1. Open `MiSTer.ini` on your SD card (located at `/media/fat/MiSTer.ini`)
2. Look for a `recents=` line. If it exists, change it to `recents=1`. If there's no `recents` line, add `recents=1` to the file.
3. Look for a `log_file_entry=` line and set it to `log_file_entry=1`. Add the line if it isn't already present.
4. Save the file and reboot MiSTer

The `recents` setting records recently launched games. `log_file_entry` records the filename selected in MiSTer's file browser, which lets Zaparoo match a MiSTer launch to a specific game. MiSTer.ini warns about the extra SD card writes from `recents`, but it's not a real concern with modern SD cards.

If you run [Zaparoo's MiSTer Main build](./main.md#game-tracking), none of this is needed: Main reports the running game to Core itself.

### Start Core earlier

The startup service in `/media/fat/linux/user-startup.sh` runs last during boot, after networking, Bluetooth and Samba, so on its own it leaves a short while after power on when a scanned token does nothing. To close that gap, Core adds an init script, `/etc/init.d/S11zaparoo`, the first time it runs, and from the next boot on it starts early in the init sequence without holding up networking or Bluetooth. There is nothing to set up.

- The script lives inside `linux/linux.img`, so a MiSTer Linux update removes it. The `user-startup.sh` entry starts Core after the update, and Core puts the script back for the boot after that. Leave the `mrext/zaparoo` line in `user-startup.sh` alone: starting the service twice is harmless.
- If you added `S11zaparoo` by hand from an earlier version of this page, Core replaces it with its own version, which starts Core in the background instead of making the rest of the boot wait.
- [Zaparoo Frontend](../../frontend/setup.mdx) starts Core sooner still: its MiSTer Main build starts Core before the menu even loads.

## Uninstall

There is no uninstall command on MiSTer. To remove Zaparoo:

1. Delete `/media/fat/Scripts/zaparoo.sh`.
2. Remove the `mrext/zaparoo` line from `/media/fat/linux/user-startup.sh`. The `/etc/init.d/S11zaparoo` script Core added does nothing once `zaparoo.sh` is gone.
3. Delete `/media/fat/zaparoo` if you also want to remove your configuration, mappings, and data.

## File paths

| Item               | Path                             |
| ------------------ | -------------------------------- |
| Config file        | `/media/fat/zaparoo/config.toml` |
| Data directory     | `/media/fat/zaparoo`             |
| Log file           | `/tmp/zaparoo/core.log`          |
| Mappings directory | `/media/fat/zaparoo/mappings`    |

The `/media/fat` directory is the top level of the SD card. The `/tmp` directory is not accessible from the SD card and is deleted when MiSTer is powered off, so Core copies the log to `/media/fat/zaparoo/core.log` when it shuts down cleanly, and when it stops on a startup problem that needs your attention.

## Device profile data

[Device profiles](../../play/profiles.md) automatically separate save files and save states on MiSTer. Existing saves remain under the shared profile, while each personal profile gets separate directories in the active storage location. If you use [RetroAchievements](alternate-launchers.md#retroachievements), Core also switches the RetroAchievements account with each profile.

## Device backups

MiSTer supports portable [device backups](../../play/backups.md) containing Zaparoo data, MiSTer settings, input mappings, saves, save states, profile-specific save directories, shared-profile saves and settings, `names.txt`, the legacy mappings file, and the profile name file. Create local backups from the Core terminal UI, or link Zaparoo Online for cloud snapshots and scheduling.

## Readers

| Type | Reader | Support | Setup | Notes |
| ---- | ------ | ------- | ----- | ----- |
| NFC/RFID | [PN532 USB](../../readers/nfc/pn532-usb.md) | Supported | Auto-detected |  |
| NFC/RFID | [PN532 Module](../../readers/nfc/pn532-module.md) | Supported | Depends on wiring | UART can auto-detect. I2C is supported. |
| NFC/RFID | [ACR122U](../../readers/nfc/acr122u.md) | Supported | Auto-detected |  |
| NFC/RFID | [USB smart card readers](../../readers/nfc/usb-smart-card-readers.md) | Supported | Auto-detected |  |
| NFC/RFID | [RC522](../../readers/nfc/rc522.md) | Limited | Via Simple Serial | Requires a microcontroller; not a direct USB reader. |
| Barcode and QR | [Zaparoo App camera](../../app/index.md) | Supported | Via Zaparoo App |  |
| Barcode and QR | [Serial barcode scanner](../../readers/barcode/index.md) | Supported | Manual config |  |
| Optical and Media | [Optical Drive](../../readers/optical-drive.md) | Supported | Auto-detected |  |
| Optical and Media | [External Drive](../../readers/external-drive.md) | Supported | Manual enable |  |
| Optical and Media | [Epilogue Operator](../../readers/epilogue-operator.md) | Supported | Auto-detected | Requires the Epilogue Operator bridge. |
| Custom and Virtual | [MQTT Reader](../../readers/mqtt.md) | Supported | Manual config |  |
| Custom and Virtual | [Simple Serial](../../readers/simple-serial.md) | Supported | Manual config |  |
| Custom and Virtual | [File Reader](../../readers/file.md) | Supported | Manual config |  |
| Displays and Integrations | [TTY2OLED](../../readers/tty2oled.md) | Supported | Manual enable |  |

Each reader's page has setup steps and troubleshooting. See [readers](../../readers/index.md) to compare them, or the [setup guide](/start/) to pick one for your setup.

## Launchers

MiSTer supports 100+ systems including consoles, computers, and arcade games. Games launch automatically using the official core folder structure from Downloader.

The RomM launcher downloads games from a RomM server. See [Media Servers](../../library/media-servers.md).

See [Launchers](./launchers.md) for the full list of supported systems, file extensions, special features, and alternate cores.

## Main forks

Some MiSTer Main forks are available with Zaparoo integration or features that work well with Zaparoo.

### Zaparoo

Zaparoo's own build of MiSTer Main ships with [Zaparoo Frontend](../../frontend/index.mdx) and works without it too. It reports the running game to Core, starts Core before the menu, locks the MiSTer menu in kiosk mode, and adds auto-save and commands a card can send. See [Zaparoo MiSTer Main](./main.md).

### spark2k06

An alternative version of MiSTer Main by [spark2k06](https://aitorgomez.net/) adds many Zaparoo-related features:

- Show status of connected reader as icon in top bar
- Zaparoo standby screen
- Box art on game load
- Many additional MGL features

See [spark2k06's repository](https://github.com/spark2k06/Main_MiSTer) for more details.

### Insert-Coin

An alternative version of MiSTer Main by [funkycochise](https://github.com/funkycochise) as part of the [Insert-Coin project](https://github.com/funkycochise/Insert-Coin). This version hides the loading screen before cores start games, which works great with Zaparoo.

## Troubleshooting

**Zaparoo does not start at boot.** Run `zaparoo` from the MiSTer **Scripts** menu and accept the prompt to enable it as a startup service, or check that `/media/fat/linux/user-startup.sh` contains the `mrext/zaparoo` line. If the Scripts menu shows **NOT WORKING**, Core started and stopped on a problem it could not fix on its own; the screen shows the last error, and the Web UI address shows the same explanation. Press **Logs** there to upload the log for support.

**Tokens do nothing for a while after power on.** Core needs a few seconds after power on to open its databases and readers. On the first boot after installing Core or updating MiSTer Linux, it also starts last in the boot sequence, so the wait is longer. See [start Core earlier](#start-core-earlier).

**Games started from the MiSTer menu are not tracked.** Playtime tracking needs `recents=1` and `log_file_entry=1` in `MiSTer.ini`. See [game tracking](#game-tracking).

**ColecoVision and Apple-I games open the core with no game.** MiSTer Main from December 3, 2026 refuses the way Core loads games on these two systems. Load the game from the core's own menu instead.

**A reader is detected by the wrong driver, or conflicts with another serial device.** Other USB serial devices, such as tty2oled or an Arduino, can confuse auto-detection. Disable `auto_detect` in `config.toml` and set the reader path manually; see [reader drivers](../../readers/drivers.md).

**Logs are empty after a reboot.** MiSTer keeps the live log in `/tmp`, which is cleared at shutdown. A copy is written to `/media/fat/zaparoo/core.log` when Core shuts down cleanly, and when it stops on a startup problem that needs your attention, but not after a crash or power cut, so collect logs right after the problem happens; see the [help page](/support/).

## FAQ

**Which NFC reader should I use with MiSTer?**

The [PN532 USB](../../readers/nfc/pn532-usb.md) reader is the recommended choice. It works out of the box with no configuration required. The [ACR122U](../../readers/nfc/acr122u.md) is also supported on MiSTer but is more prone to clone compatibility issues.

**Do I need the app to use Zaparoo on MiSTer?**

No. Once Zaparoo Core is installed, you can write tokens using the built-in TUI from the Scripts menu or the Web UI. The Zaparoo App makes things easier but is not required.

**Do I have to use Zaparoo Frontend?**

No. Core runs as a background service and can scan tokens while you continue using the standard MiSTer menu. Frontend is an optional controller-friendly library interface. The App and Web UI are also optional ways to manage Core.

**Will Zaparoo work with SNAC or through a USB hub?**

Do not plug NFC readers into the SNAC/USER port on MiSTer. It looks like USB but it's not. Use a standard USB port or hub instead. USB hubs work as expected.

**Do my existing TapTo NFC cards work after upgrading to Zaparoo?**

Yes. Zaparoo is a direct replacement for TapTo and all existing cards continue to work without being rewritten.
