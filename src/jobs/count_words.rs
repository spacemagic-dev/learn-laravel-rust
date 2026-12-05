use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::Note;

/// Counts a note's words after it's saved, so saving never waits for it.
#[derive(Queueable)]
pub struct CountWords {
    pub note: Note,
}

#[job]
impl CountWords {
    async fn handle(self) -> laravel::Result<()> {
        let mut note = self.note;
        let words = note.body.split_whitespace().count() as i64;

        update!(note { word_count: words }).await?;

        Ok(())
    }
}
