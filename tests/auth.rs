use laravel::testing::prelude::*;
use serde_json::json;

use app::models::User;

#[laravel::test]
async fn users_can_log_in_with_the_right_password(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/notes")
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn a_wrong_password_does_not_log_in(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_str()), ("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn visitors_can_sign_up(app: Application) -> laravel::Result<()> {
    app.post("/register")
        .form([
            ("name", "Ada"),
            ("email", "Ada@Example.com"),
            ("password", "correct-horse-battery"),
            ("password_confirmation", "correct-horse-battery"),
        ])
        .await
        .assert_redirect_to("/notes")
        .assert_authenticated();

    app.assert_database_has("users", json!({ "email": "ada@example.com" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn an_email_can_only_sign_up_once(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/register")
        .from("/register")
        .form([
            ("name", "Someone else"),
            ("email", user.email.as_str()),
            ("password", "correct-horse-battery"),
            ("password_confirmation", "correct-horse-battery"),
        ])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    app.assert_database_count("users", 1).await;

    Ok(())
}
