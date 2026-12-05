use laravel::queue::{Attempt, Queueable, job};

#[derive(Queueable)]
pub struct TestJob {
    pub message: String,
}

#[job]
impl TestJob {
    async fn handle(self, attempt: &Attempt) -> laravel::Result<()> {
        tracing::info!(
            id = %attempt.id(),
            run = attempt.number(),
            text = %self.message,
            "test job ran"
        );

        Ok(())
    }
}
