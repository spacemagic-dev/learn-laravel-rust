use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::{learn, test_job};

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));
    route.post("/test-job", test_job::store);

    route.get("/learn/jobs", learn::jobs::index);
    route.post("/learn/jobs/{kind}", learn::jobs::store);
    route.delete("/learn/jobs/failed", learn::jobs::destroy);

    route.get("/learn/models", learn::models::index);
    route.post("/learn/models/users/{state}", learn::models::store);
    route.delete("/learn/models/users", learn::models::destroy);
    route.get("/learn/models/queries/{name}", learn::models::query);

    route.post("/learn/forms", learn::forms::store_api);
}
