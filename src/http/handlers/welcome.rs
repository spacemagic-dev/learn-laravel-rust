use laravel::head;
use laravel::inertia::{self, Page, props};

use crate::http::handlers::learn;
use crate::seo;

pub async fn show() -> Page {
    // Without the lessons, such as on a live server that turns them off, the home page is the welcome page.
    if !learn::enabled() {
        return inertia::render("Welcome", props! { laravelVersion => laravel::VERSION });
    }

    head::merge(seo::home());

    inertia::render("Learn/Home", props! { transcript => seo::transcript() })
}
