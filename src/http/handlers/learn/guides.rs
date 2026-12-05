use std::sync::LazyLock;

use laravel::head;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::Value;

use crate::seo;

/// The written pages. Their content lives in content/guides as JSON and is compiled into the app.
const SOURCES: [&str; 9] = [
    include_str!("../../../../content/guides/cheat-sheet.json"),
    include_str!("../../../../content/guides/glossary.json"),
    include_str!("../../../../content/guides/for-rust-developers.json"),
    include_str!("../../../../content/guides/for-javascript-developers.json"),
    include_str!("../../../../content/guides/for-python-developers.json"),
    include_str!("../../../../content/guides/infrastructure.json"),
    include_str!("../../../../content/guides/production-ready.json"),
    include_str!("../../../../content/guides/migrate-from-php.json"),
    include_str!("../../../../content/guides/about.json"),
];

static GUIDES: LazyLock<Vec<Value>> = LazyLock::new(|| {
    SOURCES
        .iter()
        .map(|source| serde_json::from_str(source).expect("a guide in content/guides isn't valid JSON"))
        .collect()
});

/// Every guide, in the order the site lists them.
pub fn all() -> &'static [Value] {
    &GUIDES
}

/// Every guide's address, for the routes and the sitemap.
pub fn paths() -> impl Iterator<Item = &'static str> {
    GUIDES.iter().filter_map(|guide| guide["path"].as_str())
}

/// One handler serves every guide: the request's path picks the page.
pub async fn show(request: Request) -> laravel::Result<Page> {
    super::ensure_enabled()?;

    let Some(guide) = GUIDES.iter().find(|guide| guide["path"] == request.path()) else {
        laravel::abort!(404);
    };
    head::merge(seo::guide(guide));

    Ok(inertia::render("Learn/Guide", props! { guide => guide }))
}
