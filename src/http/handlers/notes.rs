use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::jobs::CountWords;
use crate::models::{Note, User};

#[laravel::input(fills = Note)]
#[validate(authenticated)]
pub struct StoreNote {
    #[validate(required, max_length(100))]
    title: String,
    #[validate(required, max_length(5000))]
    body: String,
}

#[laravel::auth::page(home)]
pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let notes = Note::query()
        .filter(Note::user_id.eq(user.id))
        .order_by(Note::id.desc())
        .get()
        .await?;

    Ok(inertia::render(
        "Notes/Index",
        props! { notes => notes, name => &user.name },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<StoreNote>) -> laravel::Result<Redirect> {
    let note = create!(Note {
        user_id: user.id,
        ..form
    })
    .await?;
    CountWords { note }.dispatch().await?;

    inertia::flash("saved", "Note saved. Its words are being counted in the background.")?;

    Ok(Redirect::back())
}

pub async fn destroy(user: Authenticated<User>, note: Note) -> laravel::Result<Redirect> {
    // Someone else's note gets the same 404 as one that doesn't exist, so IDs reveal nothing.
    if note.user_id != user.id {
        laravel::abort!(404);
    }

    note.delete().await?;

    Ok(Redirect::back())
}
