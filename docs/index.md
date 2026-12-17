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

<a class="hwn-pill hwn-in" href="learn/terminal/">New: <code>hwn learn</code> in your terminal <span>→</span></a>

<p class="hwn-title hwn-in">pwntools for hardware</p>

<p class="hwn-lead hwn-in">Script UART consoles, U-Boot, Linux shells, JTAG and SPI flash from one
Python file. Then triage the firmware you pulled out.</p>

<p class="hwn-actions hwn-in" markdown>
[Get started](learn/index.md){ .md-button .md-button--primary }
[GitHub](https://github.com/reflex-hs/hwntools){ .md-button }
</p>

</div>

<div class="hwn-demo hwn-in" markdown>

<div class="hwn-demo__code" markdown>

```python
from hwntools import *

ub = UBoot(serial("/dev/ttyUSB0", 115200)); ub.interrupt()
ub.run("sf probe; sf read 0x82000000 0x0 0x1000000")
ub.dump(0x82000000, 0x1000000, out="flash.bin")
```

</div>

<div class="hwn-term" role="img" aria-label="Output: U-Boot interrupted, the 16 MiB SPI flash read into RAM and dumped to flash.bin">
<div class="hwn-term__bar"><i></i><i></i><i></i></div>
<div class="hwn-term__body"><code>[+] Interrupting U-Boot autoboot: got prompt b'=> '
SF: Detected w25q128 with page size 256 Bytes, erase size 4 KiB, total 16 MiB
SF: 16777216 bytes @ 0x0 Read: OK
[+] Dumping 0x1000000 bytes from 0x82000000: 16777216 bytes</code></div>
</div>

</div>

<p class="hwn-aside">No board yet? The same calls run against the
<a href="getting-started/simulator/">built-in simulator</a>.</p>

## Install

```console
pip install hwntools            # core + the Reflex Rust tools (prebuilt, no Rust needed)
pip install "hwntools[serial]"  # + pyserial for real serial ports
```

Python 3.10 or newer. The core has zero third-party dependencies. See
[Installation](getting-started/installation.md) for the optional external programs.

## What it covers

<div class="hwn-cards" markdown>

[__Serial consoles__ Tubes over serial, TCP and processes.](guides/serial.md)
[__U-Boot__ Stop autoboot, audit the env, dump flash.](guides/uboot.md)
[__Linux shells__ Log in, run commands, move files.](guides/linux-shell.md)
[__JTAG / SWD__ OpenOCD halt, registers and memory.](guides/openocd.md)
[__SPI flash__ flashrom reads, verified twice.](guides/spi-flash.md)
[__Firmware triage__ Unpack, then find credentials.](guides/firmware.md)

</div>

<p class="hwn-aside">For devices you own or may assess. Flash writes can brick hardware.
<a href="safety/">Safety and legal</a></p>
