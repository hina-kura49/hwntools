---
description: >-
  hwntools is pwntools for hardware: script UART consoles, U-Boot, Linux shells, JTAG/OpenOCD,
  SPI flash and firmware triage from one Python file.
hide:
  - navigation
  - toc
---

# hwntools

<div class="hwn-hero" markdown>

![A circuit board wired through a USB-UART adapter to a laptop](art/hero.svg)

<p class="hwn-tagline"><b>pwntools for hardware.</b><br>
<span class="hwn-rotator" aria-label="UART, U-Boot, SPI flash, JTAG, firmware">
<span>UART</span><span>U-Boot</span><span>SPI flash</span><span>JTAG</span><span>firmware</span>
</span> — scripted from one Python file.</p>

[Learn hwntools](learn/index.md){ .md-button .md-button--primary }
[Install](getting-started/installation.md){ .md-button }
[GitHub](https://github.com/reflex-hs/hwntools){ .md-button }

</div>

<div class="hwn-flow hwn-reveal" aria-label="UART, then U-Boot, then flash.bin, then findings">
  <div class="hwn-flow__step"><img src="art/uart-adapter.svg" alt=""><span>UART</span></div>
  <div class="hwn-flow__wire"></div>
  <div class="hwn-flow__step"><img src="art/pcb.svg" alt=""><span>U-Boot</span></div>
  <div class="hwn-flow__wire"></div>
  <div class="hwn-flow__step"><img src="art/flash-bin.svg" alt=""><span>flash.bin</span></div>
  <div class="hwn-flow__wire"></div>
  <div class="hwn-flow__step"><img src="art/shield-lock.svg" alt=""><span>findings</span></div>
</div>

## Three lines

<div class="hwn-demo hwn-reveal" markdown>

<div class="hwn-demo__code" markdown>

```python
from hwntools import *

ub = UBoot(serial("/dev/ttyUSB0", 115200)); ub.interrupt()
ub.run("sf probe; sf read 0x82000000 0x0 0x1000000")
ub.dump(0x82000000, 0x1000000, out="flash.bin")
```

</div>

<div class="hwn-term" role="img" aria-label="Output: U-Boot interrupted, the 16 MiB SPI flash read into RAM and dumped to flash.bin">
<div class="hwn-term__bar"><i></i><i></i><i></i><span>python dump.py</span></div>
<div class="hwn-term__body"><code>[+] Interrupting U-Boot autoboot: got prompt b'=> '
SF: Detected w25q128 with page size 256 Bytes, erase size 4 KiB, total 16 MiB
SF: 16777216 bytes @ 0x0 Read: OK
[+] Dumping 0x1000000 bytes from 0x82000000: 16777216 bytes</code></div>
</div>

</div>

<p class="hwn-aside hwn-reveal">No board yet? The same calls run against the built-in simulator.
<a href="getting-started/simulator/">Simulator quickstart →</a></p>

## Install

```console
pip install hwntools            # core + the Reflex Rust tools (prebuilt, no Rust needed)
pip install "hwntools[serial]"  # + pyserial for real serial ports
```

Python 3.10 or newer. The core has zero third-party dependencies. See
[Installation](getting-started/installation.md) for the optional external programs.

## What it covers

<div class="grid cards hwn-cards" markdown>

-   ![](art/uart-adapter.svg){ .hwn-icon } __[Serial consoles](guides/serial.md)__

    Tubes over serial, TCP and processes. Baud rate auto-detect.

-   ![](art/pcb.svg){ .hwn-icon } __[U-Boot](guides/uboot.md)__

    Stop autoboot, audit the env, resumable flash dumps.

-   ![](art/router.svg){ .hwn-icon } __[Linux shells](guides/linux-shell.md)__

    Log in, run commands, move files over UART.

-   ![](art/jtag-debugger.svg){ .hwn-icon } __[JTAG](guides/openocd.md) · [SPI flash](guides/spi-flash.md)__

    OpenOCD RPC and verified flashrom reads.

-   ![](art/flash-bin.svg){ .hwn-icon } __[Firmware triage](guides/firmware.md)__

    Unpack, then find credentials and weak boot settings.

-   ![](art/laptop.svg){ .hwn-icon } __[Simulator](getting-started/simulator.md)__

    A fake U-Boot and Linux shell to script against.

</div>

!!! warning "Authorized use only"

    Test only devices you own or may assess. Flash writes can brick hardware.
    [Safety and legal](safety.md)

<p class="hwn-status">Alpha · <code>uart</code>, <code>openocd</code>, <code>spiflash</code>
and <code>tools</code> are experimental · <a href="changelog/">Changelog</a> · Made by
<a href="https://reflex-hs.jp">Reflex Hardware Security</a></p>
