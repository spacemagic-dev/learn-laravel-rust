use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Note {
    pub id: i64,
    pub user_id: i64,
    pub title: String,
    pub body: String,
    /// Filled in later by the `CountWords` job, so it starts out empty.
    pub word_count: Option<i64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
