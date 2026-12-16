"""CLI polish from #59: help text, K/M sizes, more --json, hexdump offsets."""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

import pytest

from hwntools.cli import _int, build_parser, main
from hwntools.sim import FakeUBoot, PtyBridge

from .conftest import posix_only

MEM = bytes(range(256)) * 4


# --------------------------------------------------------------------------- sizes
@pytest.mark.parametrize(
    ("text", "value"),
    [
        ("4096", 4096),
        ("0x82000000", 0x82000000),
        ("64k", 64 << 10),
        ("16M", 16 << 20),
        ("16MiB", 16 << 20),
        ("1G", 1 << 30),
        ("0x10K", 0x10 << 10),
        ("1_000", 1000),
        ("-16", -16),
    ],
)
def test_sizes_take_k_and_m(text: str, value: int) -> None:
    assert _int(text) == value


@pytest.mark.parametrize("text", ["16Z", "", "abc", "0x", "1.5M"])
def test_bad_sizes_say_what_is_expected(text: str) -> None:
    with pytest.raises(argparse.ArgumentTypeError, match="expected a number like"):
        _int(text)


def test_size_error_does_not_leak_the_function_name(capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit):
        main(["uboot", "dump", "-p", "x", "--addr", "0", "--size", "16Z", "-o", "x"])
    err = capsys.readouterr().err
    assert "_int" not in err
    assert "expected a number like" in err


# --------------------------------------------------------------------------- help text
def _actions(parser: argparse.ArgumentParser):  # type: ignore[no-untyped-def]
    for action in parser._actions:
        if isinstance(action, argparse._SubParsersAction):
            for name, sub in action.choices.items():
                if name == "learn":  # has its own long help in the epilog
                    continue
                yield from _actions(sub)
        elif not isinstance(action, (argparse._HelpAction, argparse._VersionAction)):
            yield parser.prog, action


def test_every_argument_has_help() -> None:
    missing = [
        f"{prog} {action.option_strings or action.dest}"
        for prog, action in _actions(build_parser())
        if not action.help
    ]
    assert missing == []


def test_help_shows_defaults_and_docker(capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit):
        main(["uboot", "dump", "--help"])
    out = capsys.readouterr().out
    assert "(default: 0x1000)" in out  # --chunk
    assert "(default: 115200)" in out  # --baud
    with pytest.raises(SystemExit):
        main(["fw", "unpack", "--help"])
    assert "Docker" in capsys.readouterr().out


# --------------------------------------------------------------------------- hexdump
def test_hexdump_negative_offset_counts_from_the_end(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    f = tmp_path / "f.bin"
    f.write_bytes(bytes(range(0x40)))
    assert main(["hexdump", str(f), "-s", "-16"]) == 0
    out = capsys.readouterr().out
    assert out.startswith("00000030  30 31")
    assert "-0000010" not in out


@pytest.mark.parametrize("offset", ["0x40", "0x50", "-0x41"])
def test_hexdump_offset_outside_the_file(
    tmp_path: Path, offset: str, capsys: pytest.CaptureFixture[str]
) -> None:
    f = tmp_path / "f.bin"
    f.write_bytes(bytes(0x40))
    # "-s=-0x41": argparse before 3.14 takes a bare "-0x41" for an option name.
    assert main(["hexdump", str(f), f"-s={offset}"]) == 2
    assert "outside the 0x40 bytes" in capsys.readouterr().err


# --------------------------------------------------------------------------- --json
def test_entropy_json(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    f = tmp_path / "f.bin"
    f.write_bytes(bytes(0x1000) + bytes(range(256)) * 16)
    assert main(["entropy", str(f), "--block", "4k", "--json"]) == 0
    rows = json.loads(capsys.readouterr().out)
    assert [r["offset"] for r in rows] == [0, 0x1000]
    assert rows[0]["entropy"] == 0.0
    assert rows[1]["entropy"] == 8.0
    assert rows[1]["size"] == 0x1000


def test_autobaud_json(capsys: pytest.CaptureFixture[str]) -> None:
    code = main(["autobaud", "-p", "loop://", "--bauds", "115200", "--time", "0.1", "--json"])
    assert code == 0
    rows = json.loads(capsys.readouterr().out)
    assert rows[0]["baud"] == 115200
    assert isinstance(rows[0]["score"], float)
    assert isinstance(rows[0]["sample"], str)


@posix_only
def test_uboot_dump_json(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    out = tmp_path / "d.bin"
    with PtyBridge(FakeUBoot(memory=MEM, autoboot_delay=10)) as bridge:
        args = ["-q", "--timeout", "3", "uboot", "dump", "-p", bridge.port, "--interrupt"]
        args += ["--addr", "0x80000000", "--size", "1k", "-o", str(out), "--json"]
        assert main(args) == 0
    info = json.loads(capsys.readouterr().out)
    assert info == {
        "addr": 0x80000000,
        "size": 0x400,
        "out": str(out),
        "bytes": 0x400,
        "sha256": hashlib.sha256(MEM).hexdigest(),
        "resumed_from": None,
    }
