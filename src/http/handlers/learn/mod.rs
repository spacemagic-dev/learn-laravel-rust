pub mod auth;
pub mod forms;
pub mod guides;
pub mod jobs;
pub mod journey;
pub mod models;
pub mod project;
pub mod rust;
pub mod structure;

use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;

use laravel::task;

use crate::config::lessons::Lessons;

/// The most users the lessons create, so visitors to the shared demo can't fill the server's disk.
const MAX_USERS: u64 = 200;

/// Whether the lessons are served: `LESSONS` decides, and unset they run everywhere but production.
pub fn enabled() -> bool {
    let config = laravel::config();
    config
        .section::<Lessons>()
        .enabled
        .unwrap_or(!config.app.env.is_production())
}

/// Whether the lessons run on a live server, where every visitor shares the same data.
pub fn shared_demo() -> bool {
    enabled() && laravel::config().app.env.is_production()
}

fn ensure_enabled() -> laravel::Result<()> {
    if !enabled() {
        laravel::abort!(404);
    }
    Ok(())
}

/// The project folder the lessons show: `LESSONS_SOURCE` on a server, or the folder the app was built in.
fn root() -> PathBuf {
    laravel::config()
        .section::<Lessons>()
        .source
        .clone()
        .map_or_else(|| PathBuf::from(env!("CARGO_MANIFEST_DIR")), PathBuf::from)
}

/// Reads the given project files, skipping any that are missing.
async fn read_sources(files: &'static [&'static str]) -> laravel::Result<BTreeMap<&'static str, String>> {
    let root = root();
    let sources = task::spawn_blocking(move || {
        files
            .iter()
            .filter_map(|path| Some((*path, fs::read_to_string(root.join(path)).ok()?)))
            .collect()
    })
    .await?;

    Ok(sources)
}
