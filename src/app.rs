use laravel::foundation::ApplicationBuilder;
use laravel::head::{Head, Robots};
use laravel::{Application, inertia, model};

use crate::config::services::Analytics;
use crate::http::middleware::{HandleInertiaRequests, example_middleware, lesson_head};
use crate::models::User;
use crate::{routes, seo};

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(laravel::db::migrations!("database/migrations"))
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.trust_proxies(["127.0.0.1", "::1"]);
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(lesson_head)
                    .append(example_middleware);
            });
        })
        .with_views(|views, _| {
            views.minijinja(|environment| {
                environment.add_function("readable", |url: String| {
                    laravel::view::minijinja::Value::from_serialize(seo::readable(&url))
                });
                environment.add_function("analytics_token", || {
                    laravel::config()
                        .section::<Analytics>()
                        .cloudflare_token
                        .clone()
                        .unwrap_or_default()
                });
            });
        })
        .with_head(|head, _| {
            head.defaults(seo::defaults());
            // Error pages stay out of search results.
            head.errors(Head::new().robots([Robots::NoIndex, Robots::Follow]));
        })
}

pub fn create() -> Application {
    configure().create()
}
