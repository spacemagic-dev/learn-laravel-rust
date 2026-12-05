use laravel::model::create;
use laravel::queue;
use laravel::testing::prelude::*;
use serde_json::json;

use app::jobs::CountWords;
use app::models::{Note, User};

#[laravel::test]
async fn guests_are_sent_to_log_in(app: Application) -> laravel::Result<()> {
    app.get("/notes").await.assert_redirect_to("/login");
    app.get("/learn/auth/secret").await.assert_redirect_to("/login");

    app.post("/notes")
        .form([("title", "Hello"), ("body", "From a guest")])
        .await
        .assert_redirect_to("/login");
    app.assert_database_count("notes", 0).await;

    Ok(())
}

#[laravel::test]
async fn users_can_save_a_note(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let queue = queue::fake();

    app.post("/notes")
        .acting_as(&user)
        .from("/notes")
        .form([("title", "Hello"), ("body", "My first note")])
        .await
        .assert_redirect_back_without_errors();

    app.assert_database_has("notes", json!({ "user_id": user.id, "title": "Hello" }))
        .await;
    queue.assert_pushed_times::<CountWords>(1);

    Ok(())
}

#[laravel::test]
async fn notes_need_a_title_and_body_within_the_limits(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/notes")
        .acting_as(&user)
        .from("/notes")
        .form([("title", ""), ("body", "")])
        .await
        .assert_redirect_back_with_errors(&["title", "body"]);

    let long_title = "a".repeat(101);
    let long_body = "a".repeat(5001);
    app.post("/notes")
        .acting_as(&user)
        .from("/notes")
        .form([("title", long_title.as_str()), ("body", long_body.as_str())])
        .await
        .assert_redirect_back_with_errors(&["title", "body"]);

    app.assert_database_count("notes", 0).await;

    Ok(())
}

#[laravel::test]
async fn users_can_delete_their_own_notes(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let note = create!(Note {
        user_id: user.id,
        title: "Mine",
        body: "Delete me"
    })
    .await?;

    app.delete(format!("/notes/{}", note.id))
        .acting_as(&user)
        .from("/notes")
        .await
        .assert_redirect();

    app.assert_model_missing(&note).await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_delete_someone_elses_note(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let note = create!(Note {
        user_id: owner.id,
        title: "Not yours",
        body: "Hands off"
    })
    .await?;

    app.delete(format!("/notes/{}", note.id))
        .acting_as(&stranger)
        .await
        .assert_not_found();

    app.assert_model_exists(&note).await;

    Ok(())
}
