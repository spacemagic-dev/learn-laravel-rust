use laravel::testing::prelude::*;
use serde_json::{Value, json};

use app::models::User;

fn without_lessons() -> Application {
    app::testing::configure().with_env("LESSONS", "false").create()
}

#[laravel::test(app = without_lessons)]
async fn turning_the_lessons_off_brings_back_the_welcome_page(app: Application) {
    app.get("/").await.assert_inertia().component("Welcome");
    app.get("/learn/structure").await.assert_status(404);
    app.post("/api/learn/models/users/verified").await.assert_status(404);
}

#[laravel::test]
async fn the_lessons_stop_adding_users_once_the_demo_is_full(app: Application) -> laravel::Result<()> {
    User::factory().count(200).create().await?;

    app.post("/api/learn/models/users/verified")
        .header("accept", "application/json")
        .await
        .assert_status(429);
    app.post("/api/learn/forms")
        .json(json!({
            "name": "Ada",
            "email": "ada@example.com",
            "password": "correct-horse",
            "password_confirmation": "correct-horse",
        }))
        .await
        .assert_status(422)
        .assert_json_path_where("errors.email.0", |message: String| message.contains("200 users"));
    assert_eq!(User::query().count().await?, 200);

    Ok(())
}

#[laravel::test]
async fn learn_redirects_to_the_first_lesson(app: Application) {
    app.get("/learn").await.assert_redirect();
}

#[laravel::test]
async fn the_structure_lesson_shows_the_project_source(app: Application) {
    app.get("/learn/structure")
        .await
        .assert_inertia()
        .component("Learn/Structure")
        .satisfies("files", |files: Vec<Value>| {
            files
                .iter()
                .any(|file| file["path"] == "src/app.rs" && file["source"].is_string())
        });
}

#[laravel::test]
async fn the_structure_lesson_never_shows_the_env_file(app: Application) {
    app.get("/learn/structure")
        .await
        .assert_inertia()
        .satisfies("files", |files: Vec<Value>| {
            files
                .iter()
                .all(|file| file["path"] != ".env" || file["source"].is_null())
        });
}
