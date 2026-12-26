---
sidebar_position: 8
sidebar_label: Media Database and Scraping
description: "Update the Zaparoo Core media database, download libretro artwork, fill in GameDataBase game info, or import local metadata, covers, and manuals."
keywords: [zaparoo media database, zaparoo scraper, gamedatabase, zaparoo gamelist.xml, zaparoo artwork, emulationstation media folder, mister arcade metadata, zaparoo ignore folder, zaparooignore, exclude folder from media database]
---

# Media Database and Scraping

Core's media database is a rebuildable index of games, apps, videos, music, and other launchable media on your device. A media database update finds those items and makes them searchable. Scraping then adds artwork and game information, either downloaded from online sources such as ScreenScraper or imported from local files.

If you use Zaparoo Frontend on MiSTer, start with [Add Artwork and Metadata](../frontend/scraping.mdx) for a task-oriented setup guide. This page is the detailed Core reference for database updates, scraper behavior, paths, and supported files.

Database updates and scrapes never move, modify, or delete your games. Scrapers only update media that already exists in the database.

:::info Archive support depends on the platform
On MiSTer, Zaparoo can browse ZIP archives like folders and index supported files inside them. Other platforms cannot browse or launch a file inside a ZIP archive. A launcher may still support the ZIP file itself as media when `.zip` is one of its declared formats. Check the relevant [platform launcher documentation](../platforms/index.mdx) rather than assuming one system's archive behavior applies everywhere.
:::

## Updating the media database

Update the database after adding or removing media, installing games in a supported launcher, or changing launcher paths. Start an update from either interface:

- In the Zaparoo App, open **Settings > Manage media**, choose **All systems** or specific systems, then select **Update media database**.
- In the [terminal UI](../core/tui.md#managing-media), open **Manage media** and start an update.

After changing settings, mappings, or custom launchers outside the app, [reload Core](../core/tui.md#reload-core) before updating the database. This lets Core rediscover launcher configuration before it scans for media.

The rebuildable media database is separate from Core's user database, which stores favorites, launcher overrides, history, and token mappings. If the media database is corrupt, Core can [rebuild it without deleting that user data](../core/cli.md#database-recovery). Scraped metadata and artwork must be imported again after a rebuild.

A folder that holds one game, such as a PlayStation folder with one `.cue` and its `.bin` tracks or one `.m3u` and its discs, is shown as that game when you browse, with its artwork and tags, instead of as a plain folder. This includes a folder holding a single ROM, and a folder of loose disc images (`.cue`, `.chd`, `.iso`, `.bin`, `.img`, or `.pbp`) that all belong to the same title. Folders with several games or nested folders stay ordinary folders.

Arcade set archives and ScummVM launch files get readable titles from their projects' game lists when Core recognizes the set or game ID. For example, `dkong.zip` becomes **Donkey Kong** and `sky.scummvm` becomes **Beneath a Steel Sky**. Update the media database to apply these names to an existing library.

The [`libretro-thumbnails`](#libretro-thumbnails) source downloads artwork when you run it, and [`gamedatabase`](#gamedatabase) reads game information built into Core. The other sources import files already on your device, such as packs installed by Update All or artwork prepared with MiSTer Companion or Skraper.

### Ignoring folders

To keep a folder out of the media database, create an empty file named `.zaparooignore` inside it. The next media database update skips that folder and everything in its subfolders. Delete the file and update again to include the folder.

## Running a scrape

Start a scrape from the [Zaparoo App](../app/index.md) under **Settings**, or from the [TUI](../core/tui.md) under **Manage media**.

You can scrape your whole library, specific [systems](./systems.md), or a single game or folder in clients that offer it. Only one scrape runs at a time, and scraping cannot run while a media database update is in progress. A running scrape can be paused, resumed, or cancelled, and one interrupted by a restart picks up where it left off.

By default a scrape skips media that has already been scraped, so repeat runs are quick. A **force** (full re-scrape) processes everything again, refreshes existing metadata, and cleans up references to artwork files that have since been removed. When a scraper matches a game again, it also removes tags it added before that its source no longer lists. Tags added by Core versions before v2.25.0 are only cleared by [rebuilding the media database](../core/cli.md#database-recovery).

To import descriptions and tags without artwork, turn on **Metadata only (skip art)** when you set up the scrape in the TUI. It is offered for scrapers that import both. Artwork already stored is kept, and a later normal scrape still adds the artwork that was skipped.

## Scrapers

The `gamelist.xml` and `media-folder` scrapers are based on the [EmulationStation](https://emulationstation.org/) folder conventions used by distributions like [Batocera](../platforms/batocera/index.md), RetroBat, ES-DE, RetroDECK, and RetroPie, and run on all [platforms](../platforms/index.mdx) wherever the matching files are present. `screenscraper`, `hasheous`, `retroachievements`, `arcadedb`, `launchbox`, `steamgriddb`, `vps`, and `libretro-thumbnails` download from online sources, and `gamedatabase` and `mame` read data built into Core. `mister-docs` reads the artwork and manual databases Update All installs on a MiSTer, `mister-arcade` reads the MiSTer arcade catalog, `pinup-popper` reads the PinUP Popper library on Windows, `playnite` reads the Playnite library on Windows, `romm` reads a RomM server, and `kodi`, `jellyfin`, and `plex` read the Kodi, Jellyfin, and Plex libraries.

### libretro-thumbnails

The `libretro-thumbnails` scraper downloads box art, screenshots, and title screens from the [libretro thumbnail server](https://thumbnails.libretro.com), the same source RetroArch uses. It is available across Core platforms for systems covered by the source. It does not download descriptions, tags, or manuals.

Run it from your client's scraper picker. In [Zaparoo Frontend](../frontend/scraping.mdx#download-libretro-artwork), select **libretro thumbnails** as the **Source** in **Update metadata**, then choose the systems to cover. It never runs automatically after a media database update.

Core matches artwork by filename first, then by title and region. Arcade set archives and ScummVM launch files also match by their catalog titles. A game without matching artwork stays unchanged.

Downloads are stored under [`media.image_dir`](../core/config/media.md#image_dir) (which defaults to `images/` in Core's data directory). Normal runs skip games already processed by this source and reuse downloaded files. Use a force re-scrape, called **Replace existing** in Frontend, to process them again and download fresh images. When the thumbnail server cannot be reached, the scraper matches against the images already in that folder.

### screenscraper

The `screenscraper` scraper downloads game information and artwork from [ScreenScraper](https://www.screenscraper.fr), a community database that covers most systems. It adds descriptions, release year, developer, publisher, genre, player count, rating, age rating, and franchise, plus the artwork set in [`[scraper] media`](../core/config/media.md#scraper-media): box art, screenshots, title screens, and logos by default, with videos, manuals, and more available. It runs on every platform, only when you start it.

Core matches each game by a ScreenScraper ID from an earlier scrape or a `gamelist.xml`, then by the file's checksums, name, and size, then by disc serial, then by title. On MiSTer it skips the checksums and matches by name and size. Files over 128 MB are matched without checksums too.

ScreenScraper limits how many lookups each user can make per day. Without an account, Core looks up one game at a time. With a ScreenScraper account, Core uses the speed and daily allowance ScreenScraper gives that account. Add your login to [`auth.toml`](../core/config/service.md#auth-file):

```toml
["https://api.screenscraper.fr"]
username = "your-screenscraper-username"
password = "your-screenscraper-password"
```

When the day's allowance runs out, the scrape stops and says so. It resets at midnight in France. Games ScreenScraper doesn't know are not looked up again unless you force a re-scrape.

### hasheous

The `hasheous` scraper looks up games on [Hasheous](https://hasheous.org) by their checksums, and reads game information and artwork from [IGDB](https://www.igdb.com) through it. It adds descriptions, release year, developer, publisher, genre, themes, player count, ratings, age rating, and franchise, plus box art, screenshots, fan art, and logos as set in [`[scraper] media`](../core/config/media.md#scraper-media). It needs no account. It runs on every platform, only when you start it.

On MiSTer, which doesn't compute checksums, and for games whose checksums Hasheous doesn't know, it searches IGDB by the exact title instead. A title shared by two different games on the same system is skipped.

### retroachievements

The `retroachievements` scraper downloads game information and artwork from [RetroAchievements](https://retroachievements.org). It adds release year, developer, publisher, and genre, marks hacks, homebrew, prototypes, demos, and unlicensed games, and downloads box art, title screens, and screenshots. When a game has an achievement set that works with your copy, it also stores the number of achievements and points, and tags the game `achievements:retroachievements`, so you can [launch a random game](../zapscript/launch.md#launchrandom) that has achievements:

```zapscript
**launch.random:snes?tags=achievements:retroachievements
```

It reads nothing about your own progress. It runs on every platform, only when you start it.

It needs a RetroAchievements account. Add your username and web API key, found in your RetroAchievements account settings, to [`auth.toml`](../core/config/service.md#auth-file):

```toml
["https://retroachievements.org"]
username = "your-retroachievements-username"
password = "your-web-api-key"
```

Core matches each game by the same file hash RetroAchievements emulators use, then by exact title on the system. On MiSTer it skips hashing and matches by title, except for arcade sets. Some files always match by title: encrypted 3DS games, Dreamcast and Jaguar CD games in `.chd` format, and compressed Wii images such as `.rvz` and `.wbfs`. A copy whose hash the achievement set doesn't list gets the game's information and artwork, but no achievement details.

### arcadedb

The `arcadedb` scraper downloads arcade game information and artwork for MAME sets from [ArcadeDB](https://adb.arcadeitalia.net), run by motoschifo, with game histories from [arcade-history.com](https://www.arcade-history.com). It adds the game's history as its description, plus release year, developer, genre, franchise, player count, controls and button count, vertical screen rotation, rating, languages, the parent set of a clone, and MAME's driver status. It needs no account. It runs on every platform, only when you start it.

ZIP and 7z sets match by file name, and MiSTer `.mra` files by the set name inside them. Sets ArcadeDB doesn't know are not looked up again unless you force a re-scrape.

ArcadeDB has screenshots, title screens, marquees, flyers, cabinet photos, and short gameplay videos, but no box art or logos. With the default [`[scraper] media`](../core/config/media.md#scraper-media) list it downloads screenshots and title screens. Add `marquee`, `flyer`, `cabinet`, or `video` to get the rest.

### launchbox

The `launchbox` scraper reads game information and artwork from the [LaunchBox Games Database](https://gamesdb.launchbox-app.com). It adds descriptions, release year, developer, publisher, genre, player count and co-op, age rating, community rating, and release type such as homebrew or early access, plus the artwork set in [`[scraper] media`](../core/config/media.md#scraper-media). LaunchBox has most kinds of artwork, including box art, logos, fan art, banners, flyers, and arcade marquees and cabinets. It needs no account. It runs on every platform, only when you start it.

The database is a single download of about 110 MB, kept in Core's data folder and downloaded again only when it changes. On MiSTer it is deleted after each run to save space, so every run downloads it again.

Games match only by exact title on the same system: the game's name, then one of its alternate names, then the file names LaunchBox lists. A game is skipped when none of these names exactly one LaunchBox game. Arcade games match by MAME set name, from a ZIP or 7z file name or the set inside a MiSTer `.mra`. When a game has artwork for several regions, Core prefers the region in the file name, then your [`media.default_regions`](../core/config/media.md#default_regions).

### steamgriddb

The `steamgriddb` scraper downloads posters, banners, fan art, and logos from [SteamGridDB](https://www.steamgriddb.com). It adds artwork only, no game information. It covers every system and runs on every platform, only when you start it.

It needs a free SteamGridDB account. Create an API key on your SteamGridDB preferences page and add it to [`auth.toml`](../core/config/service.md#auth-file) as a password with no username:

```toml
["https://www.steamgriddb.com/api/v2"]
password = "your-api-key"
```

Steam games match by their Steam app ID. Everything else matches by exact title, and when several games share the title, the game's `year` [tag](./tags.md) must pick one. Unless you set its own [`media`](../core/config/media.md#scraper-screenscraper-media) list, it downloads posters, banners, fan art, and logos rather than the general default. It skips images flagged as adult, humor, or epilepsy risks, and picks the highest-scoring image of each kind.

### gamedatabase

The `gamedatabase` scraper fills in game information from a copy of [GameDataBase](https://github.com/PigSaint/GameDataBase), by [PigSaint](https://github.com/PigSaint), that ships inside Core. It needs no download and runs on every platform.

It adds genre, player count, controls, save type, add-on hardware, franchise, release year, developer, and publisher as [tags](./tags.md), and marks compilations. It does not add artwork, descriptions, or manuals.

Console games are matched by title, and arcade games by MAME set name. When a title had several regional releases, Core prefers the region in the game's filename, then your [`media.default_regions`](../core/config/media.md#default_regions). A title that matches more than one different game is skipped. It covers Nintendo systems from the NES to the Nintendo 64 and Game Boy Advance, Sega systems from the SG-1000 to the Saturn, the PC Engine and PC-FX, Neo Geo Pocket, LaserActive, and arcade.

It runs on its own after a media database update and only fills in what a game is missing. Run it with force to write its values over what is stored, including values from other sources.

### mame

The `mame` scraper fills in arcade game details from MAME's own machine list, built into Core. It runs on every platform, on its own after a media database update that indexed arcade games. It adds the parent set of a clone, MAME's driver status (`good`, `imperfect`, or `preliminary`) as the `mamestatus` [tag](./tags.md), player count, controls, button count, and vertical screen rotation. ZIP and 7z sets match by file name, and MiSTer `.mra` files by the set name inside them. Sets MAME doesn't list are skipped.

### gamelist.xml

The `gamelist.xml` scraper imports EmulationStation metadata from a `gamelist.xml` file in each system's games folder. Compared to the `media-folder` scraper, it brings in both text metadata and artwork.

It imports:

- **Tags**: developer, publisher, year, genre, rating, player count, plus per-file region and language. These feed into the [tag system](./tags.md#scraped-tags) for matching and filtering.
- **Descriptions** and the game's ScreenScraper ID.
- **Artwork and media paths**: box art (2D, 3D, side, back), screenshots, title screens, marquees, wheels and logos, fan art, maps, plus videos and PDF manuals.

When a `gamelist.xml` entry does not list an image directly, the scraper falls back to looking in the system's `media/` folder, the same place the media-folder scraper reads.

`<folder>` entries, and `<game>` entries whose path is a folder, apply to the game a per-game disc folder is shown as, including ES-DE's convention of naming that folder with a ROM extension.

#### Custom gamelist bundles

You can keep `gamelist.xml` metadata and artwork in a separate directory instead of copying them into each ROM folder. Set a bundle root in `config.toml`:

```toml
[scraper.gamelist_xml]
custom_path = "/path/to/gamelists"
```

Create one subdirectory for each exact [system ID](./systems.md):

```text
/path/to/gamelists/
├── NES/
│   ├── gamelist.xml
│   ├── assets/
│   └── media/
└── SNES/
    ├── gamelist.xml
    └── media/
```

Core checks `<custom_path>/<system ID>/gamelist.xml` for every indexed system. Custom bundles only enrich games already in the media database; they do not create systems or game entries. Run a [media database update](../core/tui.md#managing-media) before scraping when the games have not been indexed yet.

Game `<path>` values in a custom gamelist resolve against the system's first ROM root. Artwork, video, and manual paths resolve against the custom system directory, so an image such as `./assets/cover.png` is read from `<custom_path>/<system ID>/assets/cover.png`.

For custom bundles, Core only stores an explicit image path when the file exists. If that image is missing, Core looks through EmulationStation-style `media/` folders in this order:

1. The custom system directory
2. The system's ROM roots, in configured order

A bundle can provide metadata before all of its artwork is installed. Run a force re-scrape after adding more artwork.

A normal `gamelist.xml` beside the ROMs takes precedence when it and the custom bundle both match the same game. Invalid or malformed custom files are logged and skipped without stopping other systems from scraping.

A `gamelist.xml` that cannot be read, because it is invalid XML or over the size limit, is skipped and named in an Inbox warning when the scrape ends, and the rest of the scrape carries on. The file can be up to 128 MB, or 16 MB on MiSTer, which does not have the memory for a larger one; a library that big can import its artwork through [media folders](#media-folder) instead.

#### MiSTer arcade gamelists

Scrapers like Skraper write arcade gamelists against MAME ROM sets such as `pacman.zip`, while MiSTer launches `.mra` files. On MiSTer, an entry whose `<path>` is a ROM set name is matched to the `.mra` that names that set, and artwork is looked up by the set name too. When more than one installed `.mra` uses the same set name, the entry is skipped; use an exact `.mra` path to pick one.

Core also discovers MiSTer Companion's ZapScraper output at `games/mame/gamelist.xml` beside each `_Arcade` root on MiSTer and MiSTeX. Its artwork resolves relative to `games/mame/`, with no `custom_path` setting needed. For competing set-name matches, an `_Arcade` gamelist takes priority, then a custom bundle, then this discovered source.

For other layouts, put the gamelist in a [custom bundle](#custom-gamelist-bundles) under an `Arcade` directory, or beside the `.mra` files in `_Arcade`:

```text
/media/fat/metadata/
└── Arcade/
    ├── gamelist.xml
    └── images/
        └── pacman.png
```

[Hardware classifications](../platforms/mister/launchers.md#hardware-classification) such as `CPS1` have no folder of their own, so a bundle directory named after the classification is the only way to scrape them.

### media-folder

The `media-folder` scraper imports artwork from EmulationStation-style `media/` folders without needing a `gamelist.xml`. Use it when you have media folders but no gamelist, or to pick up artwork a gamelist did not list.

It only imports images. It does not read descriptions, tags, videos, or manuals. It runs on its own after a media database update and only fills in artwork a game is missing, so artwork you add to a `media/` folder shows up after the next update.

For each game, it looks under `<system folder>/media/` in convention-named subfolders and matches files by the game's filename. For example, for `SNES/Super Mario World.sfc` it looks for files like:

```text
SNES/media/images/Super Mario World.png
SNES/media/boxart/Super Mario World.jpg
SNES/media/screenshot/Super Mario World.png
```

Common subfolders include `images`, `boxart` (and `cover`, `box2dfront`), `boxart3d`, `screenshot`, `thumbnail`, `marquee`, `wheel` (and `logo`), `fanart`, `titleshot`, and `map`. The libretro folder names `Named_Boxarts`, `Named_Snaps`, and `Named_Titles` work too, along with plurals such as `snaps` and `titles`. Folder names are matched without regard to case. Supported image types are PNG, JPG, JPEG, and WEBP. Games in subfolders are matched against the mirrored path first, then the flat filename.

A per-game folder that Core shows as one game also matches artwork named after the folder, so `PSX/media/boxart/Cool Game.png` beside a `PSX/Cool Game/` disc folder works without a gamelist. Any other folder can have artwork too: for `SNES/RPGs/`, Core checks `SNES/media/boxart/RPGs.png` and shows it as the folder's cover in clients that display folder art. It does not make the folder launchable. To keep folder artwork apart from game artwork, put it in `media/folders/` or `media/folder/`. Core checks those first for folders and never uses them for a game.

When a system exists in more than one indexed root, such as the normal games folder plus an [`index_root`](../core/config/launchers.md#index_root), Core checks each root's `media/` folder in root order and uses the first matching file. The same lookup applies when `gamelist.xml` falls back to `media/`. This lets setups with ROMs on one root and artwork on another use the same EmulationStation `media/` folder layout.

A force re-scrape also removes image references that follow this naming convention when their file is no longer on disk.

### mister-docs

The `mister-docs` scraper is MiSTer only. It imports artwork, screenshots, title screens, game information, synopses, and manuals from the **Game Artwork DBs** and **Game Manuals (EN) DBs** that [Update All](https://github.com/theypsilon/Update_All_MiSTer) installs under `docs/<system>/` on any MiSTer storage root, including the SD card, USB drives, network storage, and custom index roots. The artwork databases follow the [MiSTer Artwork Pack](https://github.com/chipster6502/MiSTer_artwork_pack) format. It never downloads anything itself.

In each system's `docs` folder it reads:

- `Artwork/index.tsv` and the images it lists, which become box art.
- `Screenshots/index.tsv` and `Titles/index.tsv` and the images they list, which become screenshots and title screens. These are separate packs in the same format.
- `gameinfo.tsv`, if present, which becomes `year`, `genre`, `developer`, and `players` [tags](./tags.md). Games it lists without an image still get their metadata.
- `synopsis_<lang>.tsv` files, if present, which become the game's description. Core uses the first language in [`media.default_langs`](../core/config/media.md#default_langs) that the pack has, then English, then whatever is there.
- PDF files in a child folder whose name contains `manual`, which become the game's manual.

Games are matched by their catalogued ROM name first, or for arcade by the set name inside each `.mra` file, then by a unique title. Update All's **Game Manuals (EN) DBs** provide the manuals.

It runs on its own after a media database update, for the systems that were updated, and only fills in what a game is missing. Run it by hand to import newly installed packs sooner, and with force to replace what is stored; a force run also removes box art, screenshot, title screen, and manual references whose files are gone.

### mister-arcade

The `mister-arcade` scraper runs on MiSTer and MiSTeX. It fills in arcade metadata from the [MiSTer arcade catalog](https://github.com/MiSTer-devel/ArcadeDatabase_MiSTer), which Core already downloads. Games are matched by the MAME set name inside each `.mra`, not by filename. It imports the year, developer, genre, series, arcade board, player count and whether players take turns, controls and button count, 15 kHz or 31 kHz video, vertical (tate) monitor rotation, and region, revision, and bootleg details for each set.

It runs on its own after a media database update that indexed arcade games and only fills in fields that are empty, so artwork and metadata from `gamelist.xml` or `mister-docs` are kept. Run it with force to refresh what it wrote. Sets the catalog does not list, mostly under `_Arcade/_alternatives`, are skipped.

### pinup-popper

The `pinup-popper` scraper is Windows only and appears when the [PinUP Popper launcher](../platforms/windows/launchers.md#pinup-popper) finds a Popper installation. It imports each table's year, manufacturer, player count, notes, genre, and wheel, playfield, backglass, and flyer images from Popper's own library. It runs on its own after a media database update for tables that have no metadata yet; run a force scrape to refresh tables that were already imported.

### vps

The `vps` scraper fills in pinball tables from the [Virtual Pinball Spreadsheet](https://virtualpinballspreadsheet.github.io) database. It adds release year, player count, manufacturer, designers, machine type such as electromechanical or solid state, board, and themes, and marks tables made for virtual pinball as homebrew. It downloads backglass and playfield images, stored as marquees and screenshots. It needs no account. It covers the `Pinball` [system](./systems.md) and runs on every platform, only when you start it.

The database is a single download, kept in Core's data folder and downloaded again only when it changes. If the server can't be reached, Core uses the stored copy.

Tables match by the name, manufacturer, and year in the file name, such as `Attack from Mars (Bally 1995) VPW 2.0.vpx`, or in a PinUP Popper game's name. A table without them matches by title together with its `year` and `developer` tags. A title alone never matches, because many tables share a name.

### playnite

The `playnite` scraper is Windows only and appears when the [Playnite launcher](../platforms/windows/launchers.md#playnite) finds Playnite or its Zaparoo extension is connected. It imports each game's release year, developers, publishers, genres, description, and cover and background images from Playnite's own library. Playnite must be running. It runs on its own after a media database update for games that have no metadata yet; run a force scrape to refresh games that were already imported.

### romm

The `romm` scraper imports metadata and cover and screenshot images from a linked [RomM server](./media-servers.md#romm): release year, developers, publishers, genres, player count, rating, regions, languages, and description. It covers games indexed from the server, and your own copies of games the server also holds, matched by file name. It runs on every platform, on its own after a media database update, while a RomM server is set up.

### kodi, jellyfin, and plex

The `kodi`, `jellyfin`, and `plex` scrapers fill in movies, shows, episodes, songs, albums, and artists indexed from a [Plex or Jellyfin server](./media-servers.md) or from Kodi's library. They add descriptions, taglines, running time, release year, genres, age rating, audience and critic ratings, directors, writers, cast, studios, countries, and artists and albums for music. Video files also get their resolution, HDR format, audio channels, and audio and subtitle languages. Each item matches exactly, by the server's own ID.

They run on their own after a media database update that read the server's library, and can be run by hand. They use the server and login set up for their launchers. A server that can't be reached is skipped with a note in the log.

They download artwork too. Unless you set [`[scraper] media`](../core/config/media.md#scraper-media) or a list of their own, they get posters, fan art, logos, thumbnails, and box art, which covers movie and show posters, episode stills, and album covers.

## What scraping produces

Scraped values become [tags](./tags.md) when Core can translate them into its tag vocabulary; a value it cannot translate is left out. Core uses tags to choose between similar media, and you can filter on them when launching by title. Scraped artwork is shown in the Zaparoo App when you browse your library, and descriptions and manuals appear in clients that display them, such as [Zaparoo Frontend](../frontend/index.mdx).

For the full metadata field mapping and the API methods used to start scrapes and read scraped data, see the [scraper subsystem reference](../core/contributing/scraper.md), a developer page maintained in the Core repository.
