use laravel::prelude::*;
use serde_json::{Value, json};

use crate::jobs::TestJob;

pub async fn store() -> laravel::Result<Json<Value>> {
    let id = TestJob {
        message: "Hello from the queue".to_string(),
    }
    .dispatch()
    .await?;

    Ok(Json(json!({ "dispatched": "TestJob", "job_id": id.to_string() })))
}
