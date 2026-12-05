# Learn Laravel Rust

The source code of [Learn Laravel Rust](https://laravel-rust.learn.spacemagic.dev), a free, visual course for PHP developers moving to [Laravel Rust](https://laravel.com/rust/docs).

The course runs inside a real Laravel Rust app, and this is that app. The lessons take it apart while it runs: routing, Inertia and React pages, models, validation, auth, queues, and a small Notes app you can break on purpose. Every page is checked against `laravel-rust` 0.1.4.

Laravel Rust is new, so there aren't many real apps to learn from yet. If you want to see how the pieces fit together outside the docs, read the code here.

## What's inside

- `src/`: the Rust app (routes, handlers, middleware, models, jobs, SEO, sitemap, `llms.txt`)
- `resources/js/`: Inertia + React + TypeScript + Tailwind pages, including the lessons
- `resources/views/app.html`: the MiniJinja root view, with a crawler-readable copy of each page
- `content/guides/`: the guides, as JSON
- `database/migrations/`: SQL migrations
- `AGENTS.md` and `.agents/skills/`: the instructions for AI coding assistants that come with the Laravel Rust starter

## Run it locally

You need Rust (through rustup) and Node.js.

```sh
cp .env.example .env
npm install
npm run dev
```

`.env.example` uses Postgres. To use SQLite instead, which is what the live site runs on, set:

```
DB_CONNECTION=sqlite
DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc
```

Then open http://localhost:8000. The lessons are on by default outside production. Set `LESSONS=false` to see the plain starter app.

## Practice

Short quizzes for this course are on LeetTrivia: [Laravel Rust](https://leettrivia.com/learn/laravel-rust/) and [Rust](https://leettrivia.com/learn/rust/).

## Found a mistake?

Please tell us through the contact form on [spacemagic.dev](https://spacemagic.dev/contact/?utm_source=github&utm_medium=readme&utm_campaign=learn-laravel-rust). This repo is the course's source, so we aren't taking pull requests.

## License

- Code: [MIT](LICENSE.md)
- Course material (lessons, guides, video, images): [CC BY-NC 4.0](CONTENT-LICENSE.md)

Learn Laravel Rust is independent and isn't affiliated with Laravel.

## Who made it

[Space Magic](https://spacemagic.dev/?utm_source=github&utm_medium=readme&utm_campaign=learn-laravel-rust) is a software studio founded in 2014 that builds web apps, mobile apps and AI tools. The course is written by our founder, [Vlad Balan](https://www.linkedin.com/in/vladbalan-dev/).

Working on a Laravel Rust project? [Talk to us](https://spacemagic.dev/contact/?utm_source=github&utm_medium=readme&utm_campaign=learn-laravel-rust).
