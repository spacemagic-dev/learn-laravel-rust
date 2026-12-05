use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::ToSpan;
use serde::Serialize;
use serde_json::{Value, json};

use super::read_sources;
use crate::jobs::LessonJob;

const FILES: [&str; 3] = [
    "src/jobs/lesson_job.rs",
    "src/http/handlers/learn/jobs.rs",
    "src/jobs/mod.rs",
];

#[derive(Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
struct QueuedJob {
    id: i64,
    queue: String,
    attempts: i64,
    reserved_at: Option<String>,
    available_at: String,
    created_at: String,
    #[db(json)]
    payload: Value,
}

#[derive(Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
struct FailedJob {
    id: i64,
    job_id: String,
    error: String,
    failed_at: String,
    #[db(json)]
    payload: Value,
}

/// The most jobs waiting at once, so visitors to the shared demo can't bury the one worker.
const MAX_QUEUED_JOBS: i64 = 50;

pub async fn show() -> laravel::Result<Page> {
    super::ensure_enabled()?;
    let sources = read_sources(&FILES).await?;

    Ok(inertia::render("Learn/Jobs", props! { sources => sources }))
}

/// A snapshot of both queue tables, which the page polls to animate the queue.
pub async fn index() -> laravel::Result<Json<Value>> {
    super::ensure_enabled()?;

    let jobs = db::query!(
        "SELECT id, queue, attempts, CAST(reserved_at AS TEXT) AS reserved_at,
                CAST(available_at AS TEXT) AS available_at, CAST(created_at AS TEXT) AS created_at, payload
         FROM jobs ORDER BY id"
    )
    .select_as::<QueuedJob>()
    .await?;

    let failed = db::query!(
        "SELECT id, job_id, error, CAST(failed_at AS TEXT) AS failed_at, payload
         FROM failed_jobs ORDER BY id DESC LIMIT 20"
    )
    .select_as::<FailedJob>()
    .await?;

    Ok(Json(json!({
        "now": laravel::now().to_string(),
        "jobs": jobs,
        "failed": failed,
    })))
}

pub async fn store(Params(kind): Params<String>) -> laravel::Result<Json<Value>> {
    super::ensure_enabled()?;

    let waiting = db::query!("SELECT COUNT(*) FROM jobs")
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
    if waiting >= MAX_QUEUED_JOBS {
        laravel::abort!(
            429,
            "{waiting} jobs are already waiting. Let the worker catch up first."
        );
    }

    let job = LessonJob { kind: kind.clone() }.dispatch();
    let id = match kind.as_str() {
        "quick" | "slow" | "fail" => job.await?,
        "delayed" => job.delay(10.seconds()).await?,
        _ => laravel::abort!(404),
    };

    Ok(Json(json!({ "jobId": id.to_string(), "kind": kind })))
}

/// The same as running `laravel queue:flush`.
pub async fn destroy() -> laravel::Result<Json<Value>> {
    super::ensure_enabled()?;

    let deleted = db::query!("DELETE FROM failed_jobs").delete().await?;

    Ok(Json(json!({ "deleted": deleted })))
}
