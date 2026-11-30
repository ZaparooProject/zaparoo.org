---
description: "Build a DIY Zaparoo NFC reader for around $10: complete guide with parts list, wiring, and 3D-printed case for Zaparoo platforms."
keywords: [zaparoo diy reader, diy nfc reader mister, zaparoo reader build, cheap nfc reader zaparoo]
---

# DIY Reader

This guide explains how to create a low-cost NFC reader using common parts. The design is compatible with Zaparoo Core on every supported platform, and the total cost of a single reader is approximately $10 USD in a small batch of 5 (as of 2024). If you would rather not build one, the ready-made [PN532 USB](../readers/nfc/pn532-usb.md) reader in the <ProductLink href="https://shop.zaparoo.com/" store="shop">Zaparoo Shop</ProductLink> is the same reader with a case.

<img src="/img/docs/community-projects/diy-reader/DIY_Reader_Complete.jpg" alt="A complete DIY Reader build" width="300"/>

## Supplies

### Equipment

- Soldering iron
- Solder
- Flux
- 3D printer

Some soldering is necessary to attach the header pins that connect the serial board to the NFC module. It requires 8 through-hole solder joints, so it's a good beginner soldering project.

Access to a 3D printer is required for color switching to show the top markings and LED window, but it's also possible to use a 3D printing service and print in one color.

### Parts

Feel free to shop around for components.

- [PN532 NFC module](../readers/nfc/pn532-module.md) - any supplier will do but must be a "PN532" module.
- <ProductLink href="https://www.aliexpress.com/item/32980998451.html" store="aliexpress">2.54mm right angle female 4-pin header</ProductLink> - attaches to the serial board.
- <ProductLink href="https://www.aliexpress.com/item/32908642552.html" store="aliexpress">2.54mm right angle male 4-pin header</ProductLink> - optional; attaches to the PN532 module but most modules come with one.
- 3D printing filament - if printing yourself, PLA or PETG is fine. A single case uses approximately 20g of filament.

## Serial PCB

This is a custom PCB which allows the PN532 to communicate with your Zaparoo device over a serial USB connection. It functions the same as a standard USB to serial cable/adapter, but has a better form factor for use in a case and does not risk incorrect voltage issues that have been found in these adapters.
This section will explain how to order the PCB from <ProductLink href="https://jlcpcb.com/" store="jlcpcb">JLCPCB</ProductLink>, but any PCB manufacturer will work.

### Upload gerber file

From the <ProductLink href="https://jlcpcb.com/" store="jlcpcb">JLCPCB</ProductLink> home page, click the "Add gerber file" button and upload the [Gerber.zip file](https://github.com/ZaparooProject/zaparoo-hardware/tree/main/diy-reader/pcb) from this repo. You'll be forwarded to the order page.

### Beginning order

Scroll down to the "PCB Assembly" section and enable this option with the side toggle. Otherwise, leave all options as default and click "NEXT" on the right sidebar.

### Board confirmation

Click "NEXT" on this page.

### Upload BOM and CPL files

Upload the [BOM-JLCPCB.xlsx file](https://github.com/ZaparooProject/zaparoo-hardware/tree/main/diy-reader/pcb) in the left file picker (BOM) and the [PickPlace-JLCPCB.xlsx file](https://github.com/ZaparooProject/zaparoo-hardware/tree/main/diy-reader/pcb) in the right file picker (CPL). Then click the "Process BOM & CPL" button.

:::info
You may receive an error about the "J2 designator". Ignore this and press "Continue". This is referring to the female header pins which you will solder yourself later.
:::

### Bill of materials

There should be nothing to do on this page. Click "NEXT".

### Component placements

You may see an error about components being offset when this page loads. Click "Ok". You can make sure the components aren't obviously in the wrong place, but it should be OK to click "NEXT" here too.

### Quote & order

Select a "Product Description" option. Something like "DIY" is fine. Then click "SAVE TO CART".

### Checkout

From here, follow the prompts to specify shipping and payment for your boards. You can also change the quantity of boards here.

And that's it. When your boards arrive you're ready for assembly.

## Case

The case is 3D printed in two parts, the top and bottom. Each part snaps together, no other assembly or parts are required.
Download STL files:

- [Micro-USB version](https://github.com/ZaparooProject/zaparoo-hardware/tree/main/diy-reader/case)
- [USB-C version](https://www.printables.com/model/970108-tapto-usb-c-style-shell)

Print each part with a 0.2mm layer height. PLA and PETG have both tested working fine. It requires approximately 20g of filament.

If you want to make the markings on the top piece more visible, you can print it in two colors. Print the first layer in one color, print layers 2 and 3 in a contrasting color, then print the rest in the original color.

Another option to make the LED lights visible is to print the layers around the USB port in a translucent filament.

It has not been tested, but it should also be no problem to use a 3D printing service to print the case. You may have to request multiple cases to reach the minimum size requirements of the service.

## Assembly

Assembly does not take long, but does require a small amount of soldering.

### Soldering

First, solder the female 4 pin header to the serial PCB, as shown in the image below. Make sure the plastic casing is flush with the PCB.

<img src="/img/docs/community-projects/diy-reader/DIY_Reader_serial_board.jpg" alt="Solder this part on the serial PCB" width="300"/>

Next, solder the male 4 pin header to the PN532 module. See the image below, it needs to be soldered into the part with only 4 holes, not the side with 8 holes.

It's important that this one goes on straight too, and it can be a little tricky to get right. You can hold one edge straight with your nail or helping hands, then solder the opposite side. Kapton tape may also help to hold it in place.

<img src="/img/docs/community-projects/diy-reader/Prepared_PN532_module.jpg" alt="Solder these pins" width="300"/>

:::note
If you touch the male pins at any point, make sure to give them a quick clean with alcohol. This can affect the connection to the module.
:::

Lastly, check the DIP switches on the PN532 module, next to the connector you soldered. They should be set to "HSU". This is how they usually come by default.

Now you can connect the 2 boards together like shown.

<img src="/img/docs/community-projects/diy-reader/Assembled_DIY_Reader_boards.jpg" alt="Assembled and connected boards" width="300"/>

### Case

<img src="/img/docs/community-projects/diy-reader/DIY_Reader_case_pieces.jpg" alt="Both printed case pieces" width="300"/>

Drop the assembled boards into the bottom half of the case, aligning the mounting holes with the indentations in the case and the micro USB slot.

<img src="/img/docs/community-projects/diy-reader/DIY_Reader_case_assembly.jpg" alt="Place boards in bottom case piece" width="300"/>

Then, place the top piece on top and push it in place into the bottom piece. They will snap shut together. It can take a little bit of force to make them snap together, but it should not be too difficult.

<img src="/img/docs/community-projects/diy-reader/Fully_assembled_DIY_Reader.jpg" alt="Fully assembled DIY Reader" width="300"/>

That is the build done. The reader is plug and play with Zaparoo on [MiSTer FPGA](../platforms/mister/index.md), [Commodore 64](../platforms/commodore64.md), and every other [PN532 USB](../readers/nfc/pn532-usb.md) supported platform.


## Contributors

- <ProductLink href="https://www.aliexpress.com/store/912024455" store="aliexpress">RetroCastle</ProductLink> - serial PCB design and testing.
- [wizzo](https://www.patreon.com/wizzo) - case design and documentation.
- [Retro Frog](https://www.printables.com/@RetroFrog) - case design advice.
