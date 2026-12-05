use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;
use serde_json::{Value, json};

use super::read_sources;
use crate::models::User;

const FILES: [&str; 2] = [
    "src/models/user.rs",
    "database/migrations/0001_01_01_000000_create_users_table.rs",
];

#[derive(Serialize, db::FromRow)]
#[serde(rename_all = "camelCase")]
struct Column {
    name: String,
    #[db(rename = "type")]
    sql_type: String,
    notnull: i64,
    pk: i64,
}

#[derive(Serialize, db::FromRow)]
struct Migration {
    id: i64,
    migration: String,
    batch: i64,
}

pub async fn show() -> laravel::Result<Page> {
    super::ensure_enabled()?;
    let sources = read_sources(&FILES).await?;

    Ok(inertia::render("Learn/Models", props! { sources => sources }))
}

/// The users table as the database sees it, its rows as the app sees them, and the migrations that ran.
pub async fn index() -> laravel::Result<Json<Value>> {
    super::ensure_enabled()?;

    // PRAGMA is SQLite's way of describing a table; this sandbox uses SQLite.
    let columns = db::query!("SELECT name, type, \"notnull\", pk FROM pragma_table_info('users')")
        .select_as::<Column>()
        .await?;
    let migrations = db::query!("SELECT id, migration, batch FROM migrations ORDER BY id")
        .select_as::<Migration>()
        .await?;
    let users = User::query().order_by(User::id).get().await?;

    Ok(Json(
        json!({ "columns": columns, "migrations": migrations, "users": users }),
    ))
}

pub async fn store(Params(state): Params<String>) -> laravel::Result<Json<User>> {
    super::ensure_enabled()?;

    if User::query().count().await? >= super::MAX_USERS {
        laravel::abort!(
            429,
            "The table already has {} users. Delete them to add more.",
            super::MAX_USERS
        );
    }

    let user = match state.as_str() {
        "verified" => User::factory().create().await?,
        "unverified" => User::factory().unverified().create().await?,
        _ => laravel::abort!(404),
    };

    Ok(Json(user))
}

pub async fn destroy() -> laravel::Result<Json<Value>> {
    super::ensure_enabled()?;

    let deleted = User::query().delete().await?;

    Ok(Json(json!({ "deleted": deleted })))
}

/// Runs one of the lesson's example queries and returns the SQL it sent along with the result.
pub async fn query(Params(name): Params<String>) -> laravel::Result<Json<Value>> {
    super::ensure_enabled()?;

    let (sql, result) = match name.as_str() {
        "all" => {
            let query = User::query();
            (query.to_sql()?, json!(query.get().await?))
        }
        "unverified" => {
            let query = User::query().filter(User::email_verified_at.is_null());
            (query.to_sql()?, json!(query.get().await?))
        }
        "newest" => {
            let query = User::query().order_by(User::id.desc()).limit(1);
            (query.to_sql()?, json!(query.first().await?))
        }
        "count" => {
            let query = User::query().filter(User::email_verified_at.is_not_null());
            (query.to_sql()?, json!(query.count().await?))
        }
        "emails" => {
            let query = User::query().order_by(User::name);
            (query.to_sql()?, json!(query.pluck(User::email).await?))
        }
        "search" => {
            let query = User::query().filter(User::name.contains("an"));
            (query.to_sql()?, json!(query.get().await?))
        }
        _ => laravel::abort!(404),
    };

    Ok(Json(json!({ "sql": sql.text(), "result": result })))
}
