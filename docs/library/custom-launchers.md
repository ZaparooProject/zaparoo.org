---
sidebar_position: 11
description: "Write custom launchers for Zaparoo Core with TOML: run any emulator or media app from a token, with expression variables, lifecycle, controls, and groups."
keywords: [zaparoo custom launcher, custom launcher toml, zaparoo emulator integration, launcher expression variables]
---

# Custom Launchers

Custom launchers are user-defined launchers configured with [TOML](https://toml.io/) files, similar to [mapping files](./mappings.md#mapping-files). Use them when your [platform](../platforms/index.mdx) does not include a launcher for an emulator or media app you want to use.

Custom launchers provide fewer options than built-in launchers. Use one when the target app can open media from a file path or URL.

:::note Media tracking limitations
Custom launcher tracking depends on how the launcher starts the app:
- With the default `blocking` lifecycle, Core tracks the direct process started by the launcher
- With `background`, Core starts the command and does not track the process afterward
- If the command hands off to another app and exits, Core may lose track of the media even with `blocking`

When Core cannot track the launched process, features that depend on active media state, such as [hold mode](../core/config/readers.md#scan-mode) exit handling or API stop commands, may not work for that launcher.
:::

## Creating a custom launcher

To start, open the `launchers` directory in the Core data folder. Check the page for your [platform](../platforms/index.mdx) if you're not sure where that folder is.

Create a new file ending in `.toml`. This example uses `OpenEmuGB.toml`. The filename is not important, but launcher IDs are, so use a unique ID.

Open the file and add the launcher definition:

```toml
[[launchers.custom]]
id = "OpenEmuGB"
system = "Gameboy"
media_dirs = ["/Volumes/games/Gameboy"]
file_exts = [".gb"]
execute = "osascript -e 'tell application \"OpenEmu\" to open POSIX file \"[[media_path]]\"'"
```

The first line, `[[launchers.custom]]`, tells Core this is a custom launcher definition. It's required. Make sure to include the double square brackets.

:::warning Only install launchers you trust
Custom launcher files can run programs and scripts on your device with the same permissions as Zaparoo Core. Their launch commands and configured controls do not need approval through `allow_execute`. Treat installing a shared launcher file like installing a script: check what it runs before copying it into your `launchers` folder.
:::

The `id` line defines the internal ID of the launcher. It must be unique: an entry that reuses a built-in launcher's ID, or another custom launcher's, is skipped with an error in the log. You can reference it with the `?launcher=<launcher id>` advanced argument in [ZapScript](../zapscript/index.md).

The `system` line specifies which system this launcher will belong to.

The `media_dirs` line specifies a list of directories where Core should search for media. Relative paths resolve from the Core executable directory. This definition is also used to match a file to the launcher during scans.

The `file_exts` line is a list of file extensions which will match to this launcher. Extensions are automatically normalized - you can write `".gb"` or `"gb"` and both will work (a `.` prefix is added if missing and extensions are converted to lowercase).

The `execute` line is the command which will be run when a token is scanned which matches to this launcher. Expression variables are replaced by their values, then the resulting string is split into a program and arguments (respecting double and single quoted strings) and executed directly without a shell interpreter. If you need shell features like pipes or redirection, create a wrapper script and reference it here instead.

:::tip Avoid nesting another shell
Core runs your command directly, without a shell. If your `execute` command starts PowerShell or `cmd`, that shell parses your arguments again and can split quoted paths on their spaces. Run the target program directly when you can. See [Windows custom launchers](../platforms/windows/launchers.md#quoting-paths-and-powershell) for a worked example.
:::

### Available expression variables

You can use the following variables in your execute command:

| Variable | Description |
|----------|-------------|
| `[[media_path]]` | Resolved absolute path to the media file |
| `[[platform]]` | Platform ID (e.g., "linux", "windows", "mister") |
| `[[version]]` | Zaparoo Core version |
| `[[device.hostname]]` | Device hostname |
| `[[device.os]]` | Operating system ("linux", "windows", "darwin") |
| `[[device.arch]]` | System architecture ("amd64", "arm64", etc.) |
| `[[action]]` | Launch action from [launcher defaults](../core/config/launchers.md#launchersdefault) or ZapScript advanced args |
| `[[install_dir]]` | Install directory from [launcher defaults](../core/config/launchers.md#launchersdefault) |
| `[[server_url]]` | Server URL from [launcher defaults](../core/config/launchers.md#launchersdefault) |
| `[[system_id]]` | System ID the launcher belongs to |
| `[[launcher_id]]` | The launcher's ID |

### Environment variable

Custom launcher commands also receive a `ZAPAROO_ENVIRONMENT` environment variable containing a JSON object with the same data as the expression variables. This allows shell scripts to access the full context.

Save the file, restart Zaparoo Core, and run a media database update. Core should detect matching media for the launcher and make it launchable from scans.

## Add media to an existing system

A custom launcher without an `execute` line adds folders to a system your platform already launches. Games found there are indexed under that system and launch through the platform's own launcher for it, so use this when your ROMs live somewhere the platform does not scan.

```toml
[[launchers.custom]]
id = "SNESOnNAS"
system = "SNES"
media_dirs = ["/mnt/nas/roms/snes"]
file_exts = [".sfc", ".smc"]
```

Both `system` and `media_dirs` are required for an entry like this. Clients that browse folders, such as [Zaparoo Frontend](../frontend/index.mdx), can open these folders even when they sit outside the normal scan roots.

## Use a different core

To use a core or emulator core that your platform's launcher doesn't load by default, copy that launcher and change only the file it loads. `base` is the ID of the launcher to copy, and `load_path` is your file:

```toml
[[launchers.custom]]
id = "N64Turbo"
base = "Nintendo64"
load_path = "_Other/N64_Turbo"
```

The new launcher takes its system and launch behavior from `base`. Pick it per game from Frontend's **Change launcher** menu, per token with `?launcher=N64Turbo`, or for a whole system with [`systems.default`](../core/config/launchers.md#systemsdefault) or [`launchers.preference`](../core/config/launchers.md#preference). It is never chosen on its own, and it does not index any files.

An entry with `base` can only set `id`, `base`, `load_path`, and `groups`. What `load_path` means depends on the platform:

| Platform | `load_path` |
| --- | --- |
| [MiSTer](../platforms/mister/launchers.md#use-your-own-core-for-some-games) | Core path under `/media/fat`, without `.rbf` or a date suffix |
| Platforms with built-in RetroArch launchers | Core file name in the RetroArch cores folder, such as `snes9x_libretro.so` |

Launchers that don't load a core, such as standalone emulators, can't be used as a `base`. Core logs a warning and skips the entry.

## Advanced options

### kind and backend

Every custom launcher has a `kind` and a `backend`, both optional in most files:

- `kind` is `launcher` (the default) for an entry that launches media, or `virtual_system` for an entry that adds a [launchable](./launchers.md#launchables) system. Virtual systems can set `categories` to one or more of `Other` (the default), `Console`, `Computer`, `Handheld`, `Arcade`, or a name declared with [`[[systems.category]]`](../core/config/launchers.md#systemscategory); the first is where clients list the system. The older `category` key still works.
- `backend` is `command` for an entry that runs an `execute` line, or `mister_core` for a MiSTer core defined by `load_path`. When `execute` is set and `backend` is omitted, Core assumes `command`. A `command` launcher cannot also set `load_path`.

See [ROM-less MiSTer cores](../platforms/mister/launchers.md#other-cores) for `mister_core` examples.

### groups

Associate the launcher with one or more groups. Groups let you set defaults for multiple launchers at once using `[[launchers.default]]` in `config.toml`.

```toml
[[launchers.custom]]
id = "MyKodiVideo"
system = "Video"
groups = ["Kodi"]
# ...
```

```toml title="config.toml"
[[launchers.default]]
launcher = "Kodi"
server_url = "http://kodi:8080"
```

The defaults lookup checks both the launcher ID and any groups it belongs to.

### schemes

Define URL schemes the launcher handles, without the trailing `://`. This allows the launcher to be matched when launching URLs with that scheme.

```toml
[[launchers.custom]]
id = "MyPlayer"
schemes = ["myplayer"]
# ...
```

### lifecycle

Control how the launcher process is managed:

- `"blocking"` (default) - Core waits for the process and tracks it
- `"background"` - Fire and forget, Core doesn't track the process

```toml
[[launchers.custom]]
id = "BackgroundPlayer"
lifecycle = "background"
# ...
```

### controls

Define control actions that can be triggered on active media via [launcher controls](./launchers.md#launcher-controls). Values are [ZapScript](../zapscript/index.md) strings that run in a restricted control runtime. Media-launching, playlist, and nested `control` commands are blocked, but utility commands like `input.keyboard`, `execute`, `delay`, and `echo` are allowed.

The `execute` command in configured control scripts does not require an [`allow_execute`](../core/config/zapscript.md#allow_execute) entry, matching the launcher's own `execute` command. The same command sent directly from a token or the run API still requires the allowlist. Configured controls still respect `block_commands`, and remotely fetched ZapScript cannot bypass the execute restrictions.

```toml
[[launchers.custom]]
id = "RetroArchSNES"
system = "SNES"
execute = "retroarch -L snes \"[[media_path]]\""
media_dirs = ["/games/snes"]
file_exts = [".sfc", ".smc"]

[launchers.custom.controls]
save_state = "**input.keyboard:{f2}"
load_state = "**input.keyboard:{f4}"
toggle_menu = "**input.keyboard:{f1}"
toggle_pause = "**input.keyboard:{p}"
```

Available control actions are reported in the `launcherControls` field of the active media object. Scripts are validated when the launcher loads; entries with invalid ZapScript syntax are skipped with a warning in the logs.

### restricted

When set to `true`, only files matching the [`allow_file`](../core/config/launchers.md#allow_file) patterns in `config.toml` can be launched. Use this for security-sensitive launchers. An `allow_file` entry that is not a valid regular expression is skipped and logged with the reason.

```toml
[[launchers.custom]]
id = "ScriptRunner"
restricted = true
# ...
```

## More examples

### Windows emulator

```toml
[[launchers.custom]]
id = "WindowsEmulator"
system = "PS2"
media_dirs = ["C:/Games/PS2"]
file_exts = [".iso", ".chd"]
execute = "C:/Emulators/PCSX2/pcsx2.exe \"[[media_path]]\""
```

### Platform-aware launcher

This example uses expression variables to change the command by platform:

```toml
[[launchers.custom]]
id = "PlatformAware"
system = "Multi"
media_dirs = ["games"]
file_exts = [".rom"]
execute = "/opt/launchers/[[platform]]/run.sh \"[[media_path]]\" --host [[device.hostname]]"
```

## Command launchables {#command-launchables}

A custom launcher can expose a command as a virtual system on any Core platform. Add an entry to a launcher TOML file in Core's `launchers` directory:

```toml
[[launchers.custom]]
id = "Tools"
kind = "virtual_system"
backend = "command"
name = "Tools"
categories = ["Computer"]
execute = "echo tools"
```

The virtual system appears in browse and search without needing a media file. Selecting it runs `execute`. See [kind and backend](#kind-and-backend) for the category names you can use.

Core derives a stable launchable identity from `backend` and `id`, so keep those values unchanged if you want App display settings and artwork to stay attached to the entry. Restart Core or refresh the launchers, then update the media database after adding a virtual system.

For MiSTer cores that launch without media, use the [`mister_core` backend](../platforms/mister/launchers.md#add-your-own-other-core) instead.

## Troubleshooting

### Verifying your launcher loaded

Check the Zaparoo Core logs when it starts up. Look for messages about custom launchers, such as:
- `parsed custom launcher from TOML`
- `registered custom launcher`
- `loaded custom launchers`

If your launcher isn't loading, check for TOML syntax or validation errors in the logs. Invalid custom entries are ignored and logged.

### Testing commands

Before adding a command to your launcher config, test it manually in your terminal or command prompt. Replace `[[media_path]]` with an actual file path to verify it works.

### Common issues

- **Paths with spaces**: Quote the program path and `[[media_path]]` separately in your `execute` command, especially on Windows. If you wrap the command in another shell like PowerShell, that shell can split the path on its spaces. Launch the program directly instead when you can. See [Windows custom launchers](../platforms/windows/launchers.md#quoting-paths-and-powershell)
- **Launcher selection**: If several launchers match the same file, Core prefers more specific matches. Duplicate IDs or equally specific matches can be order-dependent
- **File not found**: Ensure your `media_dirs` paths are absolute or correctly relative to the Core executable directory
- **Command not found**: Verify the programs you're calling in `execute` are installed and in your system's PATH
