use laravel::queue::{Attempt, Queueable, job};
use laravel::task;
use laravel::time::ToSpan;

/// The demo job lesson 3 dispatches: `kind` decides how it behaves.
#[derive(Queueable)]
pub struct LessonJob {
    pub kind: String,
}

#[job(tries = 3, backoff = 4.seconds())]
impl LessonJob {
    async fn handle(self, attempt: &Attempt) -> laravel::Result<()> {
        match self.kind.as_str() {
            "slow" => task::sleep(5.seconds()).await,
            "fail" => {
                task::sleep(1.seconds()).await;
                return Err(laravel::Error::msg(format!(
                    "failing on purpose (attempt {} of 3)",
                    attempt.number()
                )));
            }
            _ => {}
        }

        tracing::info!(kind = %self.kind, run = attempt.number(), "lesson job finished");

        Ok(())
    }
}
