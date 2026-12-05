//! What search engines and link previews see: titles, descriptions, social tags and structured data,
//! rendered into each page's <head> on the server, where crawlers read them.

use laravel::head::schema::{Breadcrumbs, Faq, Organization, Thing, WebSite};
use laravel::head::{Head, Media, OgImage, OgType, OgVideo, Robots, TwitterCard};
use serde_json::{Value, json};

use crate::http::handlers::learn;

pub const SITE_NAME: &str = "Learn Laravel Rust";
pub const REPOSITORY: &str = "https://github.com/spacemagic-dev/learn-laravel-rust";
const HOME_TITLE: &str = "Learn Laravel Rust: a free visual course by Space Magic";
pub const DESCRIPTION: &str = "Learn Laravel Rust by taking a real app apart. Free, visual lessons for PHP developers: \
                           routing, queues, models, auth and Rust basics.";

/// A lesson's address, its title in search results and its description there (about 150 characters).
pub struct Lesson {
    pub path: &'static str,
    pub title: &'static str,
    pub description: &'static str,
}

pub const LESSONS: [Lesson; 8] = [
    Lesson {
        path: "/learn/structure",
        title: "Laravel Rust project structure, explained visually",
        description: "Every file in a real Laravel Rust app on one colour-coded map: what each one does, its PHP \
                      Laravel equivalent, and how Rust's modules connect them.",
    },
    Lesson {
        path: "/learn/journey",
        title: "How a request flows through Laravel Rust",
        description: "Follow a request through the kernel, router, middleware and handler, step by step and \
                      animated, with the real code at every stop and live requests to send.",
    },
    Lesson {
        path: "/learn/jobs",
        title: "Laravel Rust queues and background jobs, live",
        description: "Dispatch jobs and watch the real queue tables as the worker runs, retries and fails them: \
                      retries, backoff, delays and failed jobs, compared with PHP Laravel.",
    },
    Lesson {
        path: "/learn/models",
        title: "Laravel Rust models, queries and migrations",
        description: "See one database row as a Rust struct, a table and JSON, run model queries next to the \
                      SQL they generate, and compare Laravel Rust models with Eloquent.",
    },
    Lesson {
        path: "/learn/forms",
        title: "Laravel Rust form validation, hands-on",
        description: "Break a real sign-up form on purpose and see which rule caught it: typed input structs, \
                      fill structs, password hashing, and 422 JSON for API clients.",
    },
    Lesson {
        path: "/learn/auth",
        title: "Laravel Rust authentication: sessions and login",
        description: "Watch the cookie, session and user chain change as you log in and out, protect routes \
                      with Authenticate, and send guests back where they were going.",
    },
    Lesson {
        path: "/learn/rust",
        title: "Rust for PHP developers: 8 ideas with real code",
        description: "Ownership, Option, Result and ?, traits, macros and async explained for PHP developers, \
                      with the compiler errors you'll meet and examples from a real app.",
    },
    Lesson {
        path: "/learn/project",
        title: "Build a Laravel Rust feature end to end",
        description: "A real Notes feature built from a migration, model, routes, validated form, background \
                      job and React page, file by file, then exercises to try yourself.",
    },
];

/// The home page's tour video. The files live in public/video under this name.
pub const VIDEO: &str = "/video/learn-laravel-rust-request-lifecycle";
const VIDEO_TITLE: &str = "Follow one request through Laravel Rust";
const VIDEO_DESCRIPTION: &str = "A 36-second tour of the Laravel Rust request lifecycle: kernel, router, middleware and handler, each step shown in Rust beside the PHP Laravel code you already know.";
const VIDEO_PUBLISHED: &str = "2026-12-04T12:00:00+00:00";
const VIDEO_SECONDS: u32 = 36;

/// The video's narration as plain text, read from its captions so the two can't drift apart.
pub fn transcript() -> String {
    include_str!("../public/video/learn-laravel-rust-request-lifecycle.en.vtt")
        .lines()
        .skip(1)
        .filter(|line| !line.is_empty() && !line.contains("-->"))
        .collect::<Vec<_>>()
        .join(" ")
}

/// The video's entry for the home page in the sitemap, using Google's video extension.
pub fn video_sitemap_entry(url: &str) -> String {
    format!(
        "<video:video><video:thumbnail_loc>{url}{VIDEO}.jpg</video:thumbnail_loc><video:title>{VIDEO_TITLE}</video:title><video:description>{VIDEO_DESCRIPTION}</video:description><video:content_loc>{url}{VIDEO}.mp4</video:content_loc><video:duration>{VIDEO_SECONDS}</video:duration><video:publication_date>{VIDEO_PUBLISHED}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>"
    )
}

/// The LeetTrivia quizzes the site links for practice: their slug, name and what they cover.
/// The same list as resources/js/learn/Practice.tsx.
pub const QUIZZES: [(&str, &str, &str); 5] = [
    (
        "laravel-rust",
        "Laravel Rust",
        "routing, models, queues, auth and deployment",
    ),
    ("rust", "Rust", "ownership, borrowing, traits and the compiler"),
    ("php", "PHP", "the language you're translating from"),
    ("node", "Node.js", "the event loop and async, for comparison"),
    ("cloud", "Cloud", "VMs, containers, scaling and costs"),
];

/// A quiz's address on LeetTrivia.
pub fn quiz_url(slug: &str) -> String {
    format!("https://leettrivia.com/learn/{slug}/")
}

/// What a crawler that doesn't run JavaScript should read on a page: a guide's full content, or a
/// page's heading, summary and links. The root view writes it out as plain HTML and browsers remove
/// it, so AI crawlers read the same text that visitors see in the React page.
pub fn readable(url: &str) -> Value {
    if !learn::enabled() {
        return Value::Null;
    }
    let path = url.split(['?', '#']).next().unwrap_or_default();
    let guides = learn::guides::all();
    if let Some(guide) = guides.iter().find(|guide| guide["path"] == path) {
        let quiz_names: serde_json::Map<String, Value> = QUIZZES
            .iter()
            .map(|(slug, name, _)| ((*slug).to_owned(), json!(name)))
            .collect();
        return json!({ "guide": guide, "quiz_names": quiz_names });
    }

    let lessons = LESSONS
        .iter()
        .map(|lesson| json!({ "href": lesson.path, "label": lesson.title, "text": lesson.description }));
    let guide_links = guides
        .iter()
        .map(|guide| json!({ "href": guide["path"], "label": guide["h1"], "text": guide["description"] }));

    if path == "/" {
        return json!({
            "h1": "Learn the framework by taking this app apart.",
            "intro": DESCRIPTION,
            "transcript": transcript(),
            "links": lessons.chain(guide_links).collect::<Vec<_>>(),
            "quizzes": QUIZZES
                .iter()
                .map(|(slug, name, text)| json!({ "href": quiz_url(slug), "label": format!("{name} quiz"), "text": text }))
                .collect::<Vec<_>>(),
        });
    }
    match LESSONS.iter().find(|lesson| lesson.path == path) {
        Some(lesson) => json!({
            "h1": lesson.title,
            "intro": lesson.description,
            "links": lessons.collect::<Vec<_>>(),
        }),
        None => Value::Null,
    }
}

/// The site's address without a trailing slash, from APP_URL.
pub fn site_url() -> String {
    laravel::config().app.url.trim_end_matches('/').to_owned()
}

/// Every page starts from these; routes and handlers override what they need.
pub fn defaults() -> Head {
    Head::new()
        .title_template(format!("%s · {SITE_NAME} by Space Magic"))
        .description(DESCRIPTION)
        .canonical()
        .og_type(OgType::Website)
        .og_site_name(SITE_NAME)
        .og_image(
            OgImage::new("/og.png")
                .alt("Learn Laravel Rust: a free, visual course by Space Magic")
                .size(1200, 630),
        )
        .twitter_card(TwitterCard::SummaryLargeImage)
        .theme_color("#f5f6fb")
        .theme_color_for(Media::Dark, "#050f18")
}

/// The course's author, as structured data. The About page has the full story.
fn author(url: &str) -> Value {
    json!({
        "@type": "Person",
        "name": "Vlad Balan",
        "jobTitle": "Founder & CEO",
        "url": format!("{url}/about"),
        "sameAs": ["https://www.linkedin.com/in/vladbalan-dev/"],
        "worksFor": { "@type": "Organization", "name": "Space Magic", "url": "https://spacemagic.dev" },
    })
}

/// The course's home page: its own title, and structured data describing the site and the course.
pub fn home() -> Head {
    let url = site_url();
    let logo = format!("{url}/spacemagic-logo.png");
    let provider =
        json!({ "@type": "Organization", "name": "Space Magic", "url": "https://spacemagic.dev", "logo": logo });
    let lessons: Vec<_> = LESSONS
        .iter()
        .map(|lesson| json!({ "@type": "LearningResource", "name": lesson.title, "url": format!("{url}{}", lesson.path) }))
        .collect();

    let video = Thing::new("VideoObject")
        .set("name", VIDEO_TITLE)
        .set("description", VIDEO_DESCRIPTION)
        .set("thumbnailUrl", format!("{url}{VIDEO}.jpg"))
        .set("contentUrl", format!("{url}{VIDEO}.mp4"))
        .set("uploadDate", VIDEO_PUBLISHED)
        .set("duration", format!("PT{VIDEO_SECONDS}S"))
        .set("inLanguage", "en")
        .set("transcript", transcript())
        .set("isFamilyFriendly", true)
        .set("publisher", provider.clone());

    Head::new()
        .exact_title(HOME_TITLE)
        .og_video(
            OgVideo::new(format!("{url}{VIDEO}.mp4"))
                .secure_url(format!("{url}{VIDEO}.mp4"))
                .mime("video/mp4")
                .size(1280, 720),
        )
        .schema(video)
        .schema(WebSite::new().name(SITE_NAME).url(format!("{url}/")))
        .schema(
            Organization::new()
                .name("Space Magic")
                .url("https://spacemagic.dev")
                .logo(logo),
        )
        .schema(
            Thing::new("SoftwareSourceCode")
                .set("name", "Learn Laravel Rust source code")
                .set(
                    "description",
                    "The full Laravel Rust app the course runs in and teaches from.",
                )
                .set("codeRepository", REPOSITORY)
                .set("url", REPOSITORY)
                .set("programmingLanguage", json!(["Rust", "TypeScript"]))
                .set("runtimePlatform", "Laravel Rust 0.1.4")
                .set("license", "https://opensource.org/licenses/MIT")
                .set("isBasedOn", format!("{url}/"))
                .set("author", provider.clone()),
        )
        .schema(
            Thing::new("Course")
                .set("name", SITE_NAME)
                .set("description", DESCRIPTION)
                .set("url", format!("{url}/"))
                .set("inLanguage", "en")
                .set("isAccessibleForFree", true)
                .set("educationalLevel", "Beginner")
                .set("provider", provider)
                .set("author", author(&url))
                .set("hasPart", lessons),
        )
}

/// A lesson page's title, description and breadcrumbs, or nothing for any other path.
pub fn lesson(path: &str) -> Option<Head> {
    let lesson = LESSONS.iter().find(|lesson| lesson.path == path)?;
    let url = site_url();

    Some(
        Head::new().title(lesson.title).description(lesson.description).schema(
            Breadcrumbs::new()
                .item(SITE_NAME, format!("{url}/"))
                .item(lesson.title, format!("{url}{}", lesson.path)),
        ),
    )
}

/// A written guide's head, from its JSON: an exact title, its description, breadcrumbs, and its questions as FAQ data.
pub fn guide(guide: &Value) -> Head {
    let text = |key: &str| guide[key].as_str().unwrap_or_default().to_owned();
    let url = site_url();
    let mut head = Head::new()
        .exact_title(text("seoTitle"))
        .description(text("description"))
        .schema(
            Breadcrumbs::new()
                .item(SITE_NAME, format!("{url}/"))
                .item(text("eyebrow"), format!("{url}{}", text("path"))),
        );

    let questions: Vec<&Value> = guide["blocks"]
        .as_array()
        .into_iter()
        .flatten()
        .filter(|block| block["type"] == "faq")
        .flat_map(|block| block["items"].as_array().into_iter().flatten())
        .collect();
    // The About page describes the people behind the course, for search engines as well as readers.
    let people: Vec<Value> = guide["blocks"]
        .as_array()
        .into_iter()
        .flatten()
        .filter(|block| block["type"] == "people")
        .flat_map(|block| block["items"].as_array().into_iter().flatten())
        .map(|person| {
            let skills = person["skills"].as_array().filter(|skills| !skills.is_empty());
            let links: Vec<&Value> = person["links"]
                .as_array()
                .into_iter()
                .flatten()
                .map(|link| &link["href"])
                .collect();
            let mut entry = json!({
                "@type": "Person",
                "name": person["name"],
                "jobTitle": person["role"].as_str().unwrap_or_default().split(", ").next(),
                "description": person["bio"],
                "image": format!("{url}{}", person["image"].as_str().unwrap_or_default()),
                "sameAs": links,
                "worksFor": { "@type": "Organization", "name": "Space Magic", "url": "https://spacemagic.dev" },
            });
            // Empty lists aren't valid structured data, so the field is left out when there's nothing to list.
            if let Some(skills) = skills {
                entry["knowsAbout"] = json!(skills);
            }
            entry
        })
        .collect();
    if !people.is_empty() {
        head = head.schema(
            Thing::new("AboutPage")
                .set("name", text("h1"))
                .set("url", format!("{url}{}", text("path")))
                .set("about", json!({ "@type": "Organization", "name": "Space Magic", "url": "https://spacemagic.dev", "foundingDate": "2014", "member": people })),
        );
    }

    if !questions.is_empty() {
        // Plain text in the structured data: the page itself shows `code` spans.
        let plain = |value: &Value| value.as_str().unwrap_or_default().replace('`', "");
        let faq = questions.iter().fold(Faq::new(), |faq, item| {
            faq.question(plain(&item["q"]), plain(&item["a"]))
        });
        head = head.schema(faq);
    }

    head
}

/// For pages that only make sense to a signed-in visitor: kept out of search results, links still followed.
pub fn private() -> Head {
    Head::new().robots([Robots::NoIndex, Robots::Follow])
}
