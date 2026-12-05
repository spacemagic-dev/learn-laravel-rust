use laravel::auth::{Auth, Authenticated};
use laravel::db;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use super::read_sources;
use crate::models::User;

const FILES: [&str; 2] = ["src/http/handlers/learn/auth.rs", "src/routes/web.rs"];

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
}

/// The row the database session driver keeps for this browser.
#[derive(Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
struct SessionRow {
    user_id: Option<i64>,
    ip_address: Option<String>,
    last_activity: String,
}

pub async fn show(auth: Auth<User>, session: Session) -> laravel::Result<Page> {
    super::ensure_enabled()?;

    let user = auth.user().await?;
    let session_id = session.id();
    let row = db::query!(
        "SELECT user_id, ip_address, CAST(last_activity AS TEXT) AS last_activity FROM sessions WHERE id = {session_id}"
    )
    .select_one_as::<SessionRow>()
    .await?;
    let users = User::query().order_by(User::id).limit(6).get().await?;
    let sources = read_sources(&FILES).await?;

    Ok(inertia::render(
        "Learn/Auth",
        props! {
            user => user,
            session => props! { id => format!("{}…", &session_id[..8]), row => row },
            users => users,
            sources => sources,
        },
    ))
}

pub async fn login(auth: Auth<User>, form: Valid<Login>) -> laravel::Result<Redirect> {
    super::ensure_enabled()?;

    auth.attempt(&form.email, &form.password).await?;

    Ok(Redirect::intended(show, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    super::ensure_enabled()?;

    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/learn/auth"))
}

/// Only reachable when logged in: the `Authenticate` middleware on its route turns guests away first.
pub async fn secret(user: Authenticated<User>) -> laravel::Result<Page> {
    super::ensure_enabled()?;

    Ok(inertia::render(
        "Learn/AuthSecret",
        props! { name => &user.name, email => &user.email },
    ))
}
