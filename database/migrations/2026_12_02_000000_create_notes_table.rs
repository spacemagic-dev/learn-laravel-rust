use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("notes", |table| {
            table.id();
            table.foreign_id("user_id").index();
            table.string("title");
            table.text("body");
            table.big_integer("word_count").nullable();
            table.timestamps();
        })
        .await
}
