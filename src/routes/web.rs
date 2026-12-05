use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::head::Head;
use laravel::prelude::*;

use crate::http::handlers::{learn, notes, registration, seo, session, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/robots.txt", seo::robots);
    route.get("/sitemap.xml", seo::sitemap);
    route.get("/llms.txt", seo::llms);

    // Pages only a visitor signing in or signed in needs: out of search results.
    route
        .with_head(crate::seo::private())
        .middleware(RedirectIfAuthenticated)
        .group(|route| {
            route
                .get("/login", session::create)
                .with_head(Head::new().title("Log in"));
            route.post("/login", session::store);
            route
                .get("/register", registration::create)
                .with_head(Head::new().title("Sign up"));
            route.post("/register", registration::store);
        });

    route.get("/learn", async || Redirect::to("/"));
    route.get("/learn/structure", learn::structure::show);
    route.get("/learn/journey", learn::journey::show);
    route.get("/learn/jobs", learn::jobs::show);
    route.get("/learn/models", learn::models::show);
    route.get("/learn/forms", learn::forms::show);
    route.post("/learn/forms", learn::forms::store);
    route.get("/learn/auth", learn::auth::show);
    route.get("/learn/rust", learn::rust::show);
    route.post("/learn/auth/login", learn::auth::login);
    route.post("/learn/auth/logout", learn::auth::logout);
    route.get("/learn/project", learn::project::show);
    for path in learn::guides::paths() {
        route.get(path, learn::guides::show);
    }
    route
        .with_head(crate::seo::private())
        .middleware(Authenticate)
        .group(|route| {
            route.get("/learn/auth/secret", learn::auth::secret);

            route.post("/logout", session::destroy);

            route
                .get("/notes", notes::index)
                .with_head(Head::new().title("Your notes"));
            route.post("/notes", notes::store);
            route.delete("/notes/{note}", notes::destroy);
        });

    route.fallback(async || laravel::abort(404));
}
