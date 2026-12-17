<p align="center">
  <img src="https://raw.githubusercontent.com/reflex-hs/hwntools/main/docs/art/hwn-mark.svg" width="72" height="72" alt="">
</p>

<h1 align="center">hwntools</h1>

<p align="center">
  <b>pwntools for hardware.</b><br>
  Script UART consoles, U-Boot, Linux shells, JTAG and SPI flash from one Python file.<br>
  Then triage the firmware you pulled out.
</p>

<p align="center">
  <a href="https://pypi.org/project/hwntools/"><img src="https://img.shields.io/pypi/v/hwntools?style=flat-square&color=6d58f0&label=pypi" alt="PyPI"></a>
  <a href="https://pypi.org/project/hwntools/"><img src="https://img.shields.io/pypi/pyversions/hwntools?style=flat-square&color=061b31&label=python" alt="Python versions"></a>
  <a href="https://github.com/reflex-hs/hwntools/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/reflex-hs/hwntools/ci.yml?branch=main&style=flat-square&label=ci" alt="CI"></a>
  <a href="https://github.com/reflex-hs/hwntools/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-061b31?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://hwntools.reflex-hs.jp"><b>Documentation</b></a> &nbsp;·&nbsp;
  <a href="https://hwntools.reflex-hs.jp/learn/"><b>Learn</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/reflex-hs/hwntools/discussions"><b>Discussions</b></a>
</p>

<br>

## Three lines

Stop U-Boot and dump the SPI flash over the serial console:

```python
from hwntools import *

ub = UBoot(serial("/dev/ttyUSB0", 115200)); ub.interrupt()    # now power-cycle the target
ub.run("sf probe; sf read 0x82000000 0x0 0x1000000")          # flash -> RAM
ub.dump(0x82000000, 0x1000000, out="flash.bin")               # RAM -> file, resumable
```

No board yet? The same calls run against the built-in [simulator](https://hwntools.reflex-hs.jp/getting-started/simulator/).

## Install

```console
pip install hwntools              # or: uv pip install hwntools
pip install "hwntools[serial]"    # + pyserial, for real serial ports
pipx install "hwntools[serial]"   # just the hwn command, in its own environment
```

- **Python 3.10+** on Linux, macOS and Windows.
- **No third-party Python dependencies** in the core.
- **Rust tools included**: fwsift, bootlint, baudhound and mcpwarden, prebuilt.

The Rust tools come with 0.4.0 and later. With hwntools 0.3.0, install them next to it:
`pip install fwsift bootlint baudhound hwntools-mcpwarden`.

`flashrom`, `openocd`, `unblob` and `binwalk` are used when present.
See [Installation](https://hwntools.reflex-hs.jp/getting-started/installation/).

## The first day, one call per step

| | Step | Call | Guide |
|:-:|---|---|---|
| `01` | **Connect.** Find the console and its baud rate. | `autobaud()` · `serial()` | [Serial](https://hwntools.reflex-hs.jp/guides/serial/) |
| `02` | **Get in.** Stop autoboot, boot once with a root shell. | `ub.interrupt()` · `ub.inject_bootargs()` | [U-Boot](https://hwntools.reflex-hs.jp/guides/uboot/) |
| `03` | **Pull the flash.** Over U-Boot, an SPI clip or JTAG. | `ub.dump()` · `Flashrom().read()` · `OpenOCD` | [SPI flash](https://hwntools.reflex-hs.jp/guides/spi-flash/) |
| `04` | **Triage.** Unpack, then find credentials and weak boot settings. | `hwn fw analyze` | [Firmware](https://hwntools.reflex-hs.jp/guides/firmware/) |

<p align="center">
  <img src="https://raw.githubusercontent.com/reflex-hs/hwntools/main/docs/assets/demo.gif" alt="hwn fw analyze unpacking a firmware image and listing findings" width="820">
</p>

## Same feel as pwntools

| | pwntools | hwntools |
|---|---|---|
| Target | A program or a network service | A device on your desk |
| Way in | Process, TCP, SSH | UART, ser2net, JTAG / SWD, an SPI clip |
| The work | ROP, shellcode, ELF, gdb | U-Boot, shells over UART, flash dumps, firmware triage |
| Practice on | CTF challenges | The built-in simulator and `hwn learn` |
The same names where it makes sense: `recvuntil` `sendline` `interactive` `log.progress` `p32` `flat` `cyclic` `xor` `hexdump`.
hwntools does not depend on pwntools.

## Learn without a board

`hwn learn` is a terminal tutorial in nine short lessons on a simulated router: read a UART,
find the baud rate, stop U-Boot, dump the flash, analyze the firmware, get a shell, JTAG, and a
final CTF. No hardware, no network.

```console
pip install hwntools && hwn learn
```

<p align="center">
  <img src="https://raw.githubusercontent.com/reflex-hs/hwntools/main/docs/assets/learn.gif" alt="hwn learn: the lesson list, lesson 1 and a passing check" width="820">
</p>

## Safety

> [!WARNING]
> For devices you own or are permitted to assess. Writes to flash or the U-Boot environment
> raise `SafetyError` unless you pass `force=True`. Check the target's logic level (1.8, 3.3 or
> 5 V) before wiring. Read [Safety and legal](https://hwntools.reflex-hs.jp/safety/) first.

## Community

- Questions and ideas: [Discussions](https://github.com/reflex-hs/hwntools/discussions)
- Bugs and requests, for hwntools and the Rust tools: [Issues](https://github.com/reflex-hs/hwntools/issues)
- Contributing: [CONTRIBUTING.md](https://github.com/reflex-hs/hwntools/blob/main/CONTRIBUTING.md) and the [good first issues](https://github.com/reflex-hs/hwntools/labels/good%20first%20issue)
- Vulnerabilities: report privately, see [SECURITY.md](https://github.com/reflex-hs/hwntools/blob/main/SECURITY.md)
- [Code of Conduct](https://github.com/reflex-hs/hwntools/blob/main/CODE_OF_CONDUCT.md)

## License

MIT, Copyright (c) 2026 Reflex Hardware Security. The Rust tools under [`crates/`](https://github.com/reflex-hs/hwntools/tree/main/crates) are
MIT or Apache-2.0. The illustrations in [`docs/art/`](https://github.com/reflex-hs/hwntools/tree/main/docs/art) are
[Reflex Design](https://github.com/reflex-hs/reflex-design), CC BY 4.0
([details](https://github.com/reflex-hs/hwntools/blob/main/docs/art/LICENSE-ART.md)).

<br>

<p align="center">
  <sub>Built by <a href="https://reflex-hs.jp">Reflex Hardware Security</a>, hardware security assessments for robots, drones, edge AI and IoT devices.</sub>
</p>
