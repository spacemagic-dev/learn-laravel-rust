use super::read_sources;
use laravel::inertia::{self, Page, props};

/// Every file a request passes through in the lesson's scenarios.
const FILES: [&str; 14] = [
    "src/main.rs",
    "src/app.rs",
    "src/config/cors.rs",
    "src/routes/web.rs",
    "src/routes/api.rs",
    "src/http/middleware/mod.rs",
    "src/http/middleware/handle_inertia_requests.rs",
    "src/http/handlers/welcome.rs",
    "src/http/handlers/test_job.rs",
    "src/jobs/test_job.rs",
    "resources/views/app.html",
    "resources/js/app.tsx",
    "resources/js/pages/Welcome.tsx",
    "resources/js/pages/Error.tsx",
];

pub async fn show() -> laravel::Result<Page> {
    super::ensure_enabled()?;

    let sources = read_sources(&FILES).await?;

    Ok(inertia::render("Learn/Journey", props! { sources => sources }))
}
