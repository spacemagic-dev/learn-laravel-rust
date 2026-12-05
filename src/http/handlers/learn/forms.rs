use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::InvalidInput;
use serde_json::json;

use super::read_sources;
use crate::models::User;

const FILES: [&str; 1] = ["src/http/handlers/learn/forms.rs"];

#[laravel::input(fills = User)]
#[validate(anyone)]
pub struct SignUp {
    #[validate(required, max_length(50))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn show() -> laravel::Result<Page> {
    super::ensure_enabled()?;
    let sources = read_sources(&FILES).await?;
    let users = User::query().order_by(User::id.desc()).limit(5).get().await?;

    Ok(inertia::render(
        "Learn/Forms",
        props! { sources => sources, users => users },
    ))
}

/// The browser form: invalid input never reaches this function; Laravel redirects back with the errors.
pub async fn store(Valid(form): Valid<SignUp>) -> laravel::Result<Redirect> {
    super::ensure_enabled()?;
    ensure_room().await?;

    let user = create!(User { ..form }).await?;
    inertia::flash(
        "created",
        json!({ "id": user.id, "name": user.name, "email": user.email }),
    )?;

    Ok(Redirect::back())
}

/// The same input from an API client: invalid input gets a 422 JSON response instead of a redirect.
pub async fn store_api(Valid(form): Valid<SignUp>) -> laravel::Result<Json<User>> {
    super::ensure_enabled()?;
    ensure_room().await?;

    Ok(Json(create!(User { ..form }).await?))
}

/// Turns the form away, as a normal validation error, once the users table is full.
async fn ensure_room() -> laravel::Result<()> {
    if User::query().count().await? >= super::MAX_USERS {
        let message = format!(
            "The demo already has {} users. Delete some in lesson 4 first.",
            super::MAX_USERS
        );
        return Err(InvalidInput::new().with("email", message).into());
    }
    Ok(())
}
