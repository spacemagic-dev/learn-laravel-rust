use std::fs;
use std::path::Path;

use laravel::inertia::{self, Page, props};
use laravel::task;
use serde::Serialize;

const MAX_SOURCE_BYTES: u64 = 64 * 1024;

/// Listed but never opened: they hold thousands of generated files.
const UNOPENED_DIRS: [&str; 4] = ["target", "node_modules", ".git", "public/build"];
const BINARY_EXTENSIONS: [&str; 6] = ["sqlite", "ico", "webp", "png", "jpg", "woff2"];

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectFile {
    path: String,
    is_dir: bool,
    bytes: u64,
    source: Option<String>,
    hidden_because: Option<&'static str>,
}

pub async fn show() -> laravel::Result<Page> {
    super::ensure_enabled()?;

    let root = super::root();
    let files = task::spawn_blocking(move || {
        let mut files = Vec::new();
        scan(&root, "", &mut files);
        files
    })
    .await?;

    Ok(inertia::render("Learn/Structure", props! { files => files }))
}

fn scan(dir: &Path, prefix: &str, files: &mut Vec<ProjectFile>) {
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };

    for entry in entries.flatten() {
        let Ok(metadata) = entry.metadata() else {
            continue;
        };
        let name = entry.file_name().to_string_lossy().into_owned();
        let path = format!("{prefix}{name}");

        if metadata.is_dir() {
            let unopened = UNOPENED_DIRS.contains(&path.as_str());
            if !unopened {
                scan(&entry.path(), &format!("{path}/"), files);
            }
            files.push(ProjectFile {
                path,
                is_dir: true,
                bytes: 0,
                source: None,
                hidden_because: unopened.then_some("A generated folder with thousands of files, so it isn't listed."),
            });
            continue;
        }

        let bytes = metadata.len();
        let mut hidden_because = hidden_reason(&name, bytes);
        let source = match hidden_because {
            Some(_) => None,
            None => fs::read_to_string(entry.path()).ok(),
        };
        if source.is_none() && hidden_because.is_none() {
            hidden_because = Some("Not a text file.");
        }

        files.push(ProjectFile {
            path,
            is_dir: false,
            bytes,
            source,
            hidden_because,
        });
    }
}

fn hidden_reason(name: &str, bytes: u64) -> Option<&'static str> {
    let extension = Path::new(name).extension().and_then(|extension| extension.to_str());

    match name {
        ".env" => Some("Holds your local settings and secrets, so its contents stay off this page."),
        "Cargo.lock" | "package-lock.json" => {
            Some("Written by tools: thousands of exact version pins you never edit by hand.")
        }
        _ if extension.is_some_and(|extension| BINARY_EXTENSIONS.contains(&extension)) => Some("Not a text file."),
        _ if bytes > MAX_SOURCE_BYTES => Some("Too large to show here."),
        _ => None,
    }
}
