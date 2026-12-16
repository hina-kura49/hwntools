//! `--recursive`: MCP configs anywhere below a directory, such as an extracted rootfs (#58).

mod common;

use common::fixture;
use std::path::{Path, PathBuf};
use std::process::{Command, Output};

fn run(args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_mcpwarden"))
        .args(args)
        .env("NO_COLOR", "1")
        .output()
        .expect("binary runs")
}

/// A fresh, empty directory for one test.
fn tree(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("mcpwarden-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn put(root: &Path, rel: &str, from: &str) {
    let path = root.join(rel);
    std::fs::create_dir_all(path.parent().unwrap()).unwrap();
    std::fs::copy(fixture(from), path).unwrap();
}

fn write(root: &Path, rel: &str, text: &str) {
    let path = root.join(rel);
    std::fs::create_dir_all(path.parent().unwrap()).unwrap();
    std::fs::write(path, text).unwrap();
}

fn config_paths(out: &Output) -> Vec<String> {
    let v: serde_json::Value = serde_json::from_slice(&out.stdout).expect("JSON report");
    v["summary"]["configs"]
        .as_array()
        .unwrap()
        .iter()
        .map(|c| c["path"].as_str().unwrap().replace('\\', "/"))
        .collect()
}

#[test]
fn finds_configs_deep_in_a_rootfs() {
    let root = tree("rootfs");
    put(&root, "etc/robot/mcp.json", "config/approval.json");
    put(&root, "root/.vscode/mcp.json", "config/approval.json");
    put(&root, "home/u/.cursor/mcp.json", "config/approval.json");
    // Found by its contents, not its name.
    put(&root, "opt/vendor/agent.json", "config/approval.json");
    // Not MCP configs.
    write(&root, "etc/ntp.json", r#"{"servers": ["pool.ntp.org"]}"#);
    write(&root, "usr/share/app/data.json", r#"{"x": 1}"#);
    put(
        &root,
        "srv/node_modules/pkg/mcp.json",
        "config/approval.json",
    );

    // Without --recursive the top level has nothing, and the error says what to do.
    let flat = run(&["scan", root.to_str().unwrap()]);
    assert_eq!(flat.status.code(), Some(2));
    assert!(String::from_utf8_lossy(&flat.stderr).contains("--recursive"));

    let out = run(&[
        "scan",
        "-r",
        "--json",
        "--fail-on",
        "none",
        root.to_str().unwrap(),
    ]);
    assert_eq!(
        out.status.code(),
        Some(0),
        "{}",
        String::from_utf8_lossy(&out.stderr)
    );
    let paths = config_paths(&out);
    let ends: Vec<_> = [
        "etc/robot/mcp.json",
        "home/u/.cursor/mcp.json",
        "opt/vendor/agent.json",
        "root/.vscode/mcp.json",
    ]
    .iter()
    .map(|rel| paths.iter().any(|p| p.ends_with(rel)))
    .collect();
    assert_eq!(ends, [true, true, true, true], "{paths:?}");
    assert_eq!(paths.len(), 4, "{paths:?}");
    std::fs::remove_dir_all(&root).ok();
}

#[test]
fn a_config_name_without_servers_is_skipped_quietly() {
    let root = tree("noservers");
    put(&root, "etc/robot/mcp.json", "config/approval.json");
    write(&root, "etc/mcp-schema.json", r#"{"type": "object"}"#);
    write(&root, "etc/broken-mcp.json", "{ not json");
    let out = run(&[
        "scan",
        "-r",
        "--json",
        "--fail-on",
        "none",
        root.to_str().unwrap(),
    ]);
    assert_eq!(
        out.status.code(),
        Some(0),
        "{}",
        String::from_utf8_lossy(&out.stderr)
    );
    assert_eq!(config_paths(&out).len(), 1);
    std::fs::remove_dir_all(&root).ok();
}

#[test]
fn list_is_recursive_too() {
    let root = tree("list");
    put(&root, "etc/robot/mcp.json", "config/approval.json");
    let out = run(&["list", "-r", root.to_str().unwrap()]);
    assert_eq!(
        out.status.code(),
        Some(0),
        "{}",
        String::from_utf8_lossy(&out.stderr)
    );
    assert!(String::from_utf8_lossy(&out.stdout).contains("mcp.json"));
    std::fs::remove_dir_all(&root).ok();
}

#[test]
fn an_empty_tree_is_an_error() {
    let root = tree("empty");
    write(&root, "etc/hosts.json", "{}");
    let out = run(&["scan", "-r", root.to_str().unwrap()]);
    assert_eq!(out.status.code(), Some(2));
    assert!(String::from_utf8_lossy(&out.stderr).contains("no MCP config files found below it"));
    std::fs::remove_dir_all(&root).ok();
}

#[cfg(unix)]
#[test]
fn symlinks_are_not_followed() {
    let root = tree("links");
    let outside = tree("links-outside");
    put(&outside, "mcp.json", "config/approval.json");
    std::fs::create_dir_all(root.join("etc")).unwrap();
    std::os::unix::fs::symlink(outside.join("mcp.json"), root.join("etc/mcp.json")).unwrap();
    std::os::unix::fs::symlink(&outside, root.join("etc/linked-dir")).unwrap();
    put(&root, "etc/robot/mcp.json", "config/approval.json");
    let out = run(&[
        "scan",
        "-r",
        "--json",
        "--fail-on",
        "none",
        root.to_str().unwrap(),
    ]);
    let paths = config_paths(&out);
    assert_eq!(paths.len(), 1, "{paths:?}");
    assert!(paths[0].ends_with("etc/robot/mcp.json"));
    let v: serde_json::Value = serde_json::from_slice(&out.stdout).unwrap();
    assert!(v.to_string().contains("skipped, it is a symlink"));
    std::fs::remove_dir_all(&root).ok();
    std::fs::remove_dir_all(&outside).ok();
}
