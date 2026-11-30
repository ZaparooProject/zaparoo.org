---
sidebar_position: 10
description: "Configure Zaparoo reader drivers for NFC, cartridge bridges, barcode scanners, optical drives, MQTT, and other reader hardware."
keywords: [zaparoo drivers, cartridge reader driver, pn532 driver, acr122u driver, ccid nfc reader, nfc reader driver]
---

# Reader Drivers

Reader drivers let [Zaparoo Core](../core/index.md) communicate with different types of [reader hardware](./index.md). Each driver handles the protocol and connection method for one reader type.

## How drivers work

When Zaparoo Core starts, it:

1. Loads all enabled reader drivers
2. Attempts to auto-detect connected readers when auto-detect is enabled
3. Establishes connections to detected or manually configured readers
4. Begins listening for token scans

PN532 USB readers and USB smart card NFC readers such as the ACR122U support auto-detection on their listed platforms. The Epilogue Operator bridge is also detected automatically on MiSTer when its script is installed. Serial barcode scanners and Simple Serial readers, along with MQTT, display, external-drive, and fallback NFC drivers, require manual configuration or explicit enabling.

## Available drivers

### NFC readers

NFC readers support NFC tags, cards, and compatible toys such as Amiibo and LEGO Dimensions.

| Driver ID                  | Hardware           | Platforms      | Documentation                                  |
| -------------------------- | ------------------ | -------------- | ---------------------------------------------- |
| `pn532`, `pn532uart`       | PN532 USB modules  | Current Core platforms | [PN532 USB](./nfc/pn532-usb.md)       |
| `pn532i2c`, `pn532spi`     | PN532 bare modules (I2C/SPI) | Linux-based platforms | [PN532 Module](./nfc/pn532-module.md) |
| `ccid`                     | USB smart card NFC readers, such as the ACR122U | Windows, Linux-based platforms | [USB Smart Card Readers](./nfc/usb-smart-card-readers.md) |
| `libnfcacr122`             | ACR122U reader     | Linux-based platforms except MiSTer and MiSTeX | [ACR122U](./nfc/acr122u.md#libnfc-driver) |
| `legacypn532uart` (legacy) | PN532 USB fallback | Linux-based platforms | See [legacy NFC drivers](#legacy-nfc-drivers) |
| `legacypn532i2c` (legacy)  | PN532 I2C fallback | Linux-based platforms except MiSTer and MiSTeX | See [legacy NFC drivers](#legacy-nfc-drivers) |

:::note Backward compatibility
Driver IDs with underscores, such as `pn532_uart` and `simple_serial`, are still supported. Core strips underscores internally, but new configurations should use the non-underscore driver IDs shown here.
:::

#### CCID readers

The `ccid` driver supports [USB smart card readers](./nfc/usb-smart-card-readers.md) with a contactless NFC slot, including the ACR122U, ACS ACR1552U, and Feitian bR500. It replaces the Windows-only `acr122pcsc` driver. Connections and `[readers.drivers.acr122pcsc]` settings written for it apply to `ccid`.

### Optical readers

| Driver ID      | Hardware              | Platforms             | Documentation                                |
| -------------- | --------------------- | --------------------- | -------------------------------------------- |
| `opticaldrive` | CD/DVD/Blu-ray drives | Linux-based platforms | [Optical Drive](./optical-drive.md) |

The `opticaldrive` driver is enabled by default on MiSTer, LibreELEC, Batocera, Knulli, ROCKNIX, and AmberELEC, and finds a drive when it is plugged in. On other Linux-based platforms, [enable it](./optical-drive.md#enable-the-reader) first.

### Cartridge readers

| Driver ID  | Hardware                                      | Platforms | Documentation                                      |
| ---------- | --------------------------------------------- | --------- | -------------------------------------------------- |
| `operator` | Epilogue GB, SN, and 64 Operator cartridge bridges | MiSTer | [Epilogue Operator](./epilogue-operator.md) |

The `operator` driver is enabled by default. Core auto-detects it when `/media/fat/Scripts/Operator.sh` is present; no manual reader configuration is required.

### Display devices

| Driver ID  | Hardware                 | Platforms     | Documentation                      |
| ---------- | ------------------------ | ------------- | ---------------------------------- |
| `tty2oled` | TTY2OLED serial displays | Current Core platforms | [TTY2OLED](./tty2oled.md) |

`tty2oled` is disabled by default. Enable it before use.

### Barcode readers

| Driver ID      | Hardware                  | Platforms     | Documentation                                |
| -------------- | ------------------------- | ------------- | -------------------------------------------- |
| `rs232barcode` | Serial (USB-COM or RS-232) barcode/QR scanners | Current Core platforms | [Serial scanner](./barcode/index.md#hardware-scanners) |

:::info App Barcode Scanning
The Zaparoo App can also scan barcodes and QR codes using your device's camera. Scanned codes are sent to Core via the API and don't require a dedicated reader driver.
:::

### Protocol and virtual readers

These drivers support custom hardware, automation, and non-reader token sources:

| Driver ID       | Purpose                        | Platforms     | Documentation                                  |
| --------------- | ------------------------------ | ------------- | ---------------------------------------------- |
| `mqtt`          | MQTT broker integration        | Current Core platforms | [MQTT Reader](./mqtt.md)              |
| `externaldrive` | USB/SD cards as tokens         | Current Core platforms | [External Drive](./external-drive.md) |
| `simpleserial`  | Custom microcontroller readers | Current Core platforms | [Simple Serial](./simple-serial.md)   |
| `file`          | File-based virtual reader      | Current Core platforms | [File Reader](./file.md)              |

`externaldrive` is disabled by default. Enable it directly or add a manual connection for the drive you want Core to watch.

## Configuration

Readers whose drivers support auto-detection are found on their own while `auto_detect = true` in `[readers]`. Some drivers are enabled but not searched for by default; turn on auto-detect for that driver under `[readers.drivers.DRIVER_ID]`, or add a `[[readers.connect]]` entry with the driver ID and path from the tables above. Adding a connection also enables the driver. The keys and defaults are in the [readers section of the config reference](../core/config/readers.md#readers), and each reader page shows the entry it needs.

## Troubleshooting

### Reader not detected

1. Check auto-detect is enabled with `auto_detect = true` in `config.toml`.
2. Enable debug logging with `debug_logging = true` in `config.toml`.
3. Check the hardware connection. Make sure the USB cable is a data cable, not power-only.
4. Review the hardware-specific reader page for setup and troubleshooting notes.
5. Try manual configuration with `[[readers.connect]]`.
6. For a USB smart card reader that is not on the tested list, follow [get an untested reader supported](./nfc/usb-smart-card-readers.md#get-an-untested-reader-supported).

### Unable to enumerate USB device

A Linux message such as `usb 1-1-port2: unable to enumerate USB device` means the operating system could not identify the USB hardware. This happens before Zaparoo Core can open the reader, so changing reader-driver settings will not fix it until the device appears to the operating system.

Check the connection in this order:

1. Disconnect the reader, wait a few seconds, and reconnect it.
2. Try another standard USB port without an extension cable or unpowered hub. On MiSTer, do not use the SNAC/USER port.
3. If the cable is detachable, replace it with a known data cable.
4. Power the host off completely, then start it again with the reader disconnected and reconnect it after startup.
5. Test the reader and cable on another computer. If it works there but not through a hub, try a powered hub.

On Linux-based platforms, run `lsusb` to check whether the device is present. Review `dmesg` or the system log for repeated USB protocol, disconnect, or power errors. [Linux kernel USB errors](https://docs.kernel.org/driver-api/usb/error-codes.html) such as `-EPROTO`, `-EILSEQ`, and `-EOVERFLOW` can point to hardware, firmware, or cable problems.

After the device appears in `lsusb`, restart Core, then continue with the reader-specific troubleshooting steps.

### Multiple readers

You can connect multiple readers simultaneously:

```toml
[[readers.connect]]
driver = "pn532uart"
path = "/dev/ttyUSB0"

[[readers.connect]]
driver = "pn532uart"
path = "/dev/ttyUSB1"

[[readers.connect]]
driver = "opticaldrive"
path = "/dev/sr0"
```

Each reader operates independently and can scan tokens.

## Legacy NFC drivers

PN532 readers use the `pn532` driver. The older libnfc-based PN532 drivers are still available as fallback options if a reader has trouble with it.

### When to use legacy drivers

Use the legacy drivers if you experience:

- Connection issues with a PN532 reader that the `pn532` driver cannot open
- Problems reading or writing specific tag types
- I2C communication issues on embedded platforms

### Configuration

Manually configure your reader to use the legacy driver:

For PN532 UART/USB readers:

```toml
[[readers.connect]]
driver = "legacypn532uart"
path = "/dev/ttyUSB0"
```

For PN532 I2C readers:

```toml
[[readers.connect]]
driver = "legacypn532i2c"
path = "/dev/i2c-1"
```

### Limitations

The legacy drivers have the following limitations compared to the new driver:

- Higher CPU usage
- MIFARE tags require pre-formatting before use
- No FeLiCa tag support
- Less responsive feel when scanning
- Windows is not supported

### Reporting issues

If you need to use the legacy drivers, please report the issue you're experiencing with the new driver on [GitHub](https://github.com/ZaparooProject/zaparoo-core/issues) or [Discord](https://zaparoo.org/discord). Reports help improve the current PN532 driver.
