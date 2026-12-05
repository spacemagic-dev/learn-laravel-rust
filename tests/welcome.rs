use laravel::testing::prelude::*;

#[laravel::test]
async fn the_welcome_page_renders(app: Application) {
    app.get("/").await.assert_ok();
}

#[laravel::test]
async fn the_shared_footer_renders_on_multiple_pages(app: Application) {
    for path in ["/", "/learn/structure", "/login"] {
        app.get(path)
            .await
            .assert_ok()
            .assert_see("2026 Learn Laravel Rust. Built with")
            .assert_see_html("href=\"https://spacemagic.dev/?utm_source=learn\"")
            .assert_see("Space Magic");
    }
}
