use laravel::prelude::*;

use crate::http::handlers::learn;
use crate::seo::{DESCRIPTION, LESSONS, QUIZZES, SITE_NAME, quiz_url, site_url, video_sitemap_entry};

/// Lets crawlers in everywhere but the JSON API, and points them at the sitemap.
pub async fn robots() -> Response {
    format!(
        "User-agent: *\nDisallow: /api/\n\nSitemap: {}/sitemap.xml\n",
        site_url()
    )
    .with_header("content-type", "text/plain; charset=utf-8")
}

/// A plain-text map of the course for AI assistants, following the llms.txt proposal (llmstxt.org).
/// It's built from the same lessons and guides as the site, so it never goes stale.
pub async fn llms() -> Response {
    let url = site_url();
    let mut lines = vec![
        format!("# {SITE_NAME}"),
        String::new(),
        format!("> {DESCRIPTION}"),
        String::new(),
        "A free, visual course by Space Magic, built inside a real, running Laravel Rust app. Every page is \
         checked against the official documentation for laravel-rust 0.1.4, the public beta released on \
         1 December 2026. Official docs: https://laravel.com/rust/docs"
            .to_owned(),
    ];

    if learn::enabled() {
        lines.extend([String::new(), "## Lessons".to_owned(), String::new()]);
        lines.extend(
            LESSONS
                .iter()
                .map(|lesson| format!("- [{}]({url}{}): {}", lesson.title, lesson.path, lesson.description)),
        );

        lines.extend([String::new(), "## Guides".to_owned(), String::new()]);
        let field = |guide: &serde_json::Value, key: &str| guide[key].as_str().unwrap_or_default().to_owned();
        lines.extend(
            learn::guides::all()
                .iter()
                .filter(|guide| guide["path"] != "/about")
                .map(|guide| {
                    format!(
                        "- [{}]({url}{}): {}",
                        field(guide, "h1"),
                        field(guide, "path"),
                        field(guide, "description")
                    )
                }),
        );

        lines.extend([String::new(), "## Practice".to_owned(), String::new()]);
        lines.extend(
            QUIZZES
                .iter()
                .map(|(slug, name, text)| format!("- [{name} quiz on LeetTrivia]({}): {text}", quiz_url(slug))),
        );

        lines.extend([
            String::new(),
            "## About".to_owned(),
            String::new(),
            format!(
                "- [Who’s behind this course]({url}/about): the author, Space Magic, and how every lesson is checked"
            ),
            "- [Space Magic](https://spacemagic.dev): the software studio that made the course".to_owned(),
            "- [Source code on GitHub](https://github.com/spacemagic-dev/learn-laravel-rust): the full Laravel Rust app \
             the course runs in, MIT licensed"
                .to_owned(),
        ]);
    }

    (lines.join("\n") + "\n").with_header("content-type", "text/plain; charset=utf-8")
}

/// The pages worth finding in search: the home page, and the lessons when they're served.
pub async fn sitemap() -> Response {
    let url = site_url();
    let mut paths = vec!["/"];
    if learn::enabled() {
        paths.extend(LESSONS.iter().map(|lesson| lesson.path));
        paths.extend(learn::guides::paths());
    }

    // The home page carries the tour video only when it shows the lessons.
    let entries: String = paths
        .iter()
        .map(|path| {
            let video = if *path == "/" && learn::enabled() {
                video_sitemap_entry(&url)
            } else {
                String::new()
            };
            format!("  <url><loc>{url}{path}</loc>{video}</url>\n")
        })
        .collect();

    format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
         <urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\" \
         xmlns:video=\"http://www.google.com/schemas/sitemap-video/1.1\">\n{entries}</urlset>\n"
    )
    .with_header("content-type", "application/xml; charset=utf-8")
}
