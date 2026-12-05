use laravel::auth::Auth;
use laravel::db;
use laravel::inertia::{self, Page, props};

use super::read_sources;
use crate::models::User;

/// Every file the Notes feature is made of, in the order the lesson builds them.
const FILES: [&str; 9] = [
    "database/migrations/2026_12_02_000000_create_notes_table.rs",
    "src/models/note.rs",
    "src/models/mod.rs",
    "src/routes/web.rs",
    "src/http/handlers/notes.rs",
    "src/http/handlers/mod.rs",
    "src/jobs/count_words.rs",
    "src/jobs/mod.rs",
    "resources/js/pages/Notes/Index.tsx",
];

pub async fn show(auth: Auth<User>) -> laravel::Result<Page> {
    super::ensure_enabled()?;

    let migrated = db::query!("SELECT COUNT(*) FROM migrations WHERE migration LIKE '%create_notes_table'")
        .scalar::<i64>()
        .await?
        .unwrap_or(0)
        > 0;
    let notes = if migrated {
        db::query!("SELECT COUNT(*) FROM notes")
            .scalar::<i64>()
            .await?
            .unwrap_or(0)
    } else {
        0
    };
    let user = auth.user().await?.map(|user| user.name);
    let sources = read_sources(&FILES).await?;

    Ok(inertia::render(
        "Learn/Project",
        props! {
            status => props! { migrated => migrated, notes => notes, user => user },
            sources => sources,
        },
    ))
}
