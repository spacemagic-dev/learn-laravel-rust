mod handle_inertia_requests;

use laravel::head;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

pub use handle_inertia_requests::HandleInertiaRequests;

/// Gives each lesson page its own title, description and breadcrumbs, from the table in src/seo.rs.
#[middleware]
pub async fn lesson_head(request: Request, next: Next) -> Response {
    if let Some(lesson) = crate::seo::lesson(request.path()) {
        head::merge(lesson);
    }
    next.run(request).await
}

#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}
