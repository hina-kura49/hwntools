"""Lesson 4 leaves flash.bin in the workspace for lessons 5 and 6 (#55)."""

from __future__ import annotations

from pathlib import Path

from hwntools.learn import lab
from hwntools.learn.app import solution
from hwntools.learn.lessons import get_lesson

from .test_learn import _learn


def test_passing_lesson_4_saves_flash_bin(tmp_path: Path) -> None:
    app, out = _learn(tmp_path)
    app.start("4")
    (app.workspace / "04_dump.py").write_text(solution(get_lesson(4)))
    assert app.check("4") == 0
    assert (app.workspace / "flash.bin").read_bytes() == lab.firmware()
    assert "Saved the dump as" in out.getvalue()


def test_failing_lesson_4_does_not_save(tmp_path: Path) -> None:
    app, _ = _learn(tmp_path)
    app.start("4")  # the untouched template fails
    assert app.check("4") == 1
    assert not (app.workspace / "flash.bin").exists()


def test_lesson_5_creates_a_missing_flash_bin(tmp_path: Path) -> None:
    app, out = _learn(tmp_path)
    assert app.start("5") == 0
    assert (app.workspace / "flash.bin").read_bytes() == lab.firmware()
    assert "was missing" in out.getvalue()


def test_lesson_5_keeps_an_existing_flash_bin(tmp_path: Path) -> None:
    app, out = _learn(tmp_path)
    app.workspace.mkdir(parents=True, exist_ok=True)
    (app.workspace / "flash.bin").write_bytes(b"mine")
    app.start("5")
    assert (app.workspace / "flash.bin").read_bytes() == b"mine"
    assert "was missing" not in out.getvalue()
