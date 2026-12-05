use app::jobs::TestJob;
use laravel::queue;
use laravel::testing::prelude::*;

#[laravel::test]
async fn posting_to_the_endpoint_queues_the_test_job(app: Application) {
    let queue = queue::fake();

    app.post("/api/test-job").await.assert_ok();

    queue.assert_pushed_times::<TestJob>(1);
    queue.assert_pushed_where::<TestJob>(|job| job.message == "Hello from the queue");
}

#[laravel::test]
async fn the_test_job_succeeds(app: Application) {
    app.job(TestJob {
        message: "hi".to_string(),
    })
    .await
    .assert_succeeded();
}
