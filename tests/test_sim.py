"""The simulated consoles in hwntools.sim behave like the devices scripts will meet."""

from __future__ import annotations

import os
import time

import pytest

from hwntools import LinuxShell, UBoot
from hwntools.sim import FakeLinuxShell, FakeUBoot, SimTube

BASE = 0x80000000
RAM = 0x82000000
FLASH = bytes(range(256)) * 32  # 8 KiB


def uboot(**kw: object) -> UBoot:
    kw.setdefault("autoboot_delay", 5.0)
    dev = FakeUBoot(memory=b"\x00" * 0x100, mem_base=BASE, **kw)  # type: ignore[arg-type]
    ub = UBoot(SimTube(dev, timeout=2))
    ub.interrupt()
    return ub


# --------------------------------------------------------------------------- sf (#8)
def test_sf_read_copies_flash_to_ram() -> None:
    ub = uboot(flash=FLASH)
    assert "total 8 KiB" in ub.run("sf probe")
    out = ub.run(f"sf read {RAM:#x} 0x1000 0x100")
    assert "SF: 256 bytes @ 0x1000 Read: OK" in out
    assert ub.dump(RAM, 0x100) == FLASH[0x1000:0x1100]


def test_sf_read_needs_probe() -> None:
    ub = uboot(flash=FLASH)
    assert "Please run `sf probe'" in ub.run(f"sf read {RAM:#x} 0 0x10")


def test_sf_read_past_the_end_of_the_flash() -> None:
    ub = uboot(flash=FLASH)
    ub.run("sf probe")
    out = ub.run(f"sf read {RAM:#x} 0x1f00 0x200")
    assert "ERROR: attempting read past flash size (0x2000)" in out
    assert "Read: OK" not in out
    assert len(ub.tube.device.memory) == 0x100  # type: ignore[attr-defined]  # RAM untouched


def test_sf_without_flash_is_an_erased_16_mib_chip() -> None:
    ub = uboot()
    assert "total 16 MiB" in ub.run("sf probe")
    ub.run(f"sf read {RAM:#x} 0x50000 0x20")
    assert ub.dump(RAM, 0x20) == b"\xff" * 0x20


def test_sf_flash_size_pads_with_erased_bytes() -> None:
    ub = uboot(flash=FLASH, flash_size=16 << 20)
    assert "total 16 MiB" in ub.run("sf probe")
    ub.run(f"sf read {RAM:#x} 0x1ff0 0x20")
    assert ub.dump(RAM, 0x20) == FLASH[0x1FF0:] + b"\xff" * 0x10


def test_help_lists_every_command() -> None:
    lines = uboot().run("help").splitlines()
    names = {line.split("-", 1)[0].strip() for line in lines}
    assert {"boot", "bootm", "echo", "md", "printenv", "run", "saveenv", "setenv", "sf"} <= names


# --------------------------------------------------------------------------- countdown (#54)
def test_countdown_follows_bootdelay() -> None:
    env = {"bootdelay": "3", "bootcmd": "bootm"}
    dev = FakeUBoot(env=env)
    assert dev.autoboot_delay == 3.0
    assert b"autoboot:  3 " in dev.read(4096, 0.1)


def test_autoboot_delay_sets_bootdelay() -> None:
    dev = FakeUBoot(autoboot_delay=5.0)
    assert dev.env["bootdelay"] == "5"


def test_countdown_ticks_like_u_boot() -> None:
    dev = FakeUBoot(autoboot_delay=2.0)
    out = b""
    end = time.monotonic() + 3
    while dev.state == "booting" and time.monotonic() < end:
        out += dev.read(4096, 0.1)
    out += dev.read(4096, 0.1)
    assert b"autoboot:  2 \b\b\b 1 \b\b\b 0 " in out
    assert b"Starting kernel" in out


# --------------------------------------------------------------------------- stderr (#54)
@pytest.mark.skipif(os.name != "posix", reason="FakeLinuxShell runs /bin/sh")
def test_linux_shell_run_keeps_error_output(tmp_path: object) -> None:
    sh = LinuxShell(SimTube(FakeLinuxShell(credentials=None, cwd=str(tmp_path)), timeout=5))
    out = sh.run("echo before; ls /nonexistent-hwntools; echo after")
    assert out.index("before") < out.index("nonexistent-hwntools") < out.index("after")
