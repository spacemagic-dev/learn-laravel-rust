use laravel::testing::prelude::*;

use app::http::handlers::learn::guides;
use app::seo::{LESSONS, REPOSITORY};

/// Every page search engines can find: the home page, the lessons and the guides.
fn public_pages() -> Vec<&'static str> {
    std::iter::once("/")
        .chain(LESSONS.iter().map(|lesson| lesson.path))
        .chain(guides::paths())
        .collect()
}

// A guide is plain JSON and its structured data is checked when the page renders,
// so a content edit alone can break a page.
#[laravel::test]
async fn every_public_page_renders(app: Application) {
    for path in public_pages() {
        app.get(path).await.assert_ok();
    }
}

#[laravel::test]
async fn the_sitemap_lists_every_public_page(app: Application) {
    let response = app.get("/sitemap.xml").await;
    response.assert_ok();

    for path in public_pages().into_iter().filter(|path| *path != "/") {
        response.assert_see(&format!("{path}</loc>"));
    }
}

#[laravel::test]
async fn robots_txt_points_crawlers_at_the_sitemap(app: Application) {
    app.get("/robots.txt").await.assert_ok().assert_see("/sitemap.xml");
}

#[laravel::test]
async fn llms_txt_lists_the_lessons_and_the_source(app: Application) {
    let response = app.get("/llms.txt").await;
    response.assert_ok();

    for lesson in LESSONS {
        response.assert_see(lesson.path);
    }
    response.assert_see(REPOSITORY);
}

fn with_analytics() -> Application {
    app::testing::configure()
        .with_env("CLOUDFLARE_ANALYTICS_TOKEN", "test-token")
        .create()
}

fn without_analytics() -> Application {
    app::testing::configure()
        .with_env("CLOUDFLARE_ANALYTICS_TOKEN", "")
        .create()
}

#[laravel::test(app = with_analytics)]
async fn pages_carry_the_analytics_beacon_when_a_token_is_set(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_see_html("static.cloudflareinsights.com/beacon.min.js")
        .assert_see_html(r#""token": "test-token""#);
}

#[laravel::test(app = without_analytics)]
async fn pages_carry_no_analytics_without_a_token(app: Application) {
    app.get("/").await.assert_ok().assert_dont_see("cloudflareinsights");
}
