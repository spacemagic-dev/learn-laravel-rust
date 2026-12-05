use std::collections::BTreeMap;
use std::fs;
use std::path::Path;

use laravel::inertia::{self, Page, props};
use laravel::task;

/// Folders whose Rust files the lesson searches for examples.
const FOLDERS: [&str; 3] = ["src", "database", "tests"];

pub async fn show() -> laravel::Result<Page> {
    super::ensure_enabled()?;

    let root = super::root();
    let sources = task::spawn_blocking(move || {
        let mut sources = BTreeMap::new();
        for folder in FOLDERS {
            collect(&root, folder, &mut sources);
        }
        sources
    })
    .await?;

    Ok(inertia::render("Learn/Rust", props! { sources => sources }))
}

fn collect(root: &Path, relative: &str, sources: &mut BTreeMap<String, String>) {
    let Ok(entries) = fs::read_dir(root.join(relative)) else {
        return;
    };
    for entry in entries.flatten() {
        let path = format!("{relative}/{}", entry.file_name().to_string_lossy());
        if entry.path().is_dir() {
            collect(root, &path, sources);
        } else if path.ends_with(".rs")
            && let Ok(source) = fs::read_to_string(entry.path())
        {
            sources.insert(path, source);
        }
    }
}
