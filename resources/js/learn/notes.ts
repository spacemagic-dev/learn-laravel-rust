export type Layer =
    | 'backend'
    | 'frontend'
    | 'database'
    | 'tests'
    | 'settings'
    | 'tooling'
    | 'runtime'
    | 'generated'
    | 'agents';

/** How often you'll edit it: 0 never, 1 rarely, 2 sometimes, 3 all the time. */
export type Touch = 0 | 1 | 2 | 3;

export interface Note {
    title: string;
    summary: string;
    layer: Layer;
    touch: Touch;
    /** Where the same thing lives in a PHP Laravel app. */
    php?: string;
    /** A Rust or framework idea this file is a good example of. */
    concept?: { name: string; text: string };
}

export const layers: Record<
    Layer,
    { label: string; blurb: string; dot: string; chip: string; bar: string; border: string }
> = {
    backend: {
        label: 'Rust backend',
        blurb: 'Your server code: routes, handlers, models, jobs.',
        dot: 'bg-orange-500',
        chip: 'bg-orange-50 text-orange-800 ring-orange-200 dark:bg-orange-950/40 dark:text-orange-200 dark:ring-orange-800',
        bar: 'bg-orange-500',
        border: 'border-t-orange-500',
    },
    frontend: {
        label: 'React frontend',
        blurb: 'What runs in the browser: pages, styles, images.',
        dot: 'bg-sky-500',
        chip: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:ring-sky-800',
        bar: 'bg-sky-500',
        border: 'border-t-sky-500',
    },
    database: {
        label: 'Database',
        blurb: 'Table definitions and sample data.',
        dot: 'bg-emerald-500',
        chip: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:ring-emerald-800',
        bar: 'bg-emerald-500',
        border: 'border-t-emerald-500',
    },
    tests: {
        label: 'Tests',
        blurb: 'Code that checks your app still works.',
        dot: 'bg-violet-500',
        chip: 'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-950/40 dark:text-violet-200 dark:ring-violet-800',
        bar: 'bg-violet-500',
        border: 'border-t-violet-500',
    },
    settings: {
        label: 'Settings',
        blurb: 'Dependencies and environment: Cargo.toml, .env, package.json.',
        dot: 'bg-amber-500',
        chip: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-800',
        bar: 'bg-amber-500',
        border: 'border-t-amber-500',
    },
    tooling: {
        label: 'Build & tooling',
        blurb: 'Configuration for compilers, formatters, CI.',
        dot: 'bg-slate-500',
        chip: 'bg-slate-100 text-slate-700 ring-slate-300 dark:bg-slate-950/40 dark:text-slate-200 dark:ring-slate-800',
        bar: 'bg-slate-500',
        border: 'border-t-slate-500',
    },
    runtime: {
        label: 'Runtime files',
        blurb: 'Written while the app runs: the database file, logs, public files.',
        dot: 'bg-teal-500',
        chip: 'bg-teal-50 text-teal-800 ring-teal-200 dark:bg-teal-950/40 dark:text-teal-200 dark:ring-teal-800',
        bar: 'bg-teal-500',
        border: 'border-t-teal-500',
    },
    generated: {
        label: 'Generated',
        blurb: 'Created by tools. Never edit, never commit.',
        dot: 'bg-zinc-400',
        chip: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 ring-zinc-300',
        bar: 'bg-zinc-400',
        border: 'border-t-zinc-400',
    },
    agents: {
        label: 'AI agent guides',
        blurb: 'Instructions that AI coding assistants read.',
        dot: 'bg-fuchsia-500',
        chip: 'bg-fuchsia-50 text-fuchsia-800 ring-fuchsia-200 dark:bg-fuchsia-950/40 dark:text-fuchsia-200 dark:ring-fuchsia-800',
        bar: 'bg-fuchsia-500',
        border: 'border-t-fuchsia-500',
    },
};

export const touchLabels: Record<Touch, string> = {
    0: 'Never by hand',
    1: 'Rarely',
    2: 'Sometimes',
    3: 'All the time',
};

const modDeclarations: Note['concept'] = {
    name: 'Modules must be declared',
    text: 'Rust ignores a .rs file until a parent module names it with a `mod` line. The chain below shows exactly which lines make this file part of the app. Forget the line and the file silently does nothing.',
};

export const notes: Record<string, Note> = {
    // ── Root files ────────────────────────────────────────────────────────────
    '.env': {
        title: 'Local environment settings',
        summary:
            'Settings for this machine only: which database to use, the queue driver, mail, keys and tokens. The app reads it at startup. It is listed in .gitignore, so it never reaches git.',
        layer: 'settings',
        touch: 2,
        php: '.env: exactly the same idea and mostly the same variable names.',
    },
    '.env.example': {
        title: 'Template for .env',
        summary:
            'A committed copy of .env with the secrets left blank. A new developer copies it to .env and fills it in.',
        layer: 'settings',
        touch: 1,
        php: '.env.example: identical.',
    },
    '.gitignore': {
        title: 'What git ignores',
        summary: 'Keeps target/, node_modules/, .env and build output out of version control.',
        layer: 'tooling',
        touch: 1,
        php: '.gitignore: same file, with vendor/ instead of target/.',
    },
    'AGENTS.md': {
        title: 'Instructions for AI coding agents',
        summary:
            'Tells assistants like Claude how this project is laid out, which commands to run and which conventions to follow. Also a good human summary of the project.',
        layer: 'agents',
        touch: 1,
        php: 'Like the guidelines Laravel Boost installs in a PHP app.',
    },
    'CLAUDE.md': {
        title: 'Pointer for Claude Code',
        summary: 'One line, `@AGENTS.md`, so Claude Code reads the same instructions as every other agent.',
        layer: 'agents',
        touch: 0,
    },
    'Cargo.toml': {
        title: "The Rust project's manifest",
        summary:
            'Names the project, pins the minimum Rust version (1.99) and lists dependencies. `laravel-rust` is the framework; its `features` switch parts on, such as `database-sqlite`, `redis` and `sqs`. `[lib] name = "app"` is why tests write `app::...`.',
        layer: 'settings',
        touch: 2,
        php: 'composer.json',
        concept: {
            name: 'Cargo features',
            text: 'A feature is an optional part of a dependency that is only compiled when you ask for it. Fewer features means a smaller, faster-building binary. Switching database driver means editing this list.',
        },
    },
    'Cargo.lock': {
        title: 'Exact versions of every Rust dependency',
        summary:
            'Cargo writes this so every machine builds the same versions. Commit it, never edit it. `cargo update` refreshes it.',
        layer: 'generated',
        touch: 0,
        php: 'composer.lock',
    },
    'LICENSE.md': {
        title: 'License text',
        summary: 'The MIT license the starter app ships with. Change it if your project uses a different license.',
        layer: 'tooling',
        touch: 0,
    },
    'README.md': {
        title: 'Project readme',
        summary: 'The framework’s introduction with links to the docs. Replace it with notes about your own app.',
        layer: 'tooling',
        touch: 1,
        php: 'README.md: same.',
    },
    'build.rs': {
        title: 'Build script',
        summary:
            'Cargo runs this before compiling. It says "rebuild when database/migrations or database/schema changes", because migrations are compiled into the program rather than read at runtime.',
        layer: 'tooling',
        touch: 0,
        php: 'No equivalent: PHP has no compile step.',
    },
    'package.json': {
        title: 'JavaScript dependencies and scripts',
        summary:
            'Frontend packages (React, Inertia, Tailwind, Vite Plus) and the scripts behind `laravel dev`: `dev` starts the Rust server, the queue worker and Vite together.',
        layer: 'settings',
        touch: 1,
        php: 'package.json: same file and role.',
    },
    'package-lock.json': {
        title: 'Exact versions of every JS dependency',
        summary: 'Written by npm. Commit it, never edit it.',
        layer: 'generated',
        touch: 0,
        php: 'package-lock.json: same.',
    },
    'rustfmt.toml': {
        title: 'Rust formatter settings',
        summary: '`cargo fmt` formats all Rust code. This file only sets the line width to 120.',
        layer: 'tooling',
        touch: 0,
        php: 'pint.json (Laravel Pint’s config).',
    },
    'tsconfig.json': {
        title: 'TypeScript settings',
        summary:
            'Strict type checking for the frontend, and the `@/` alias, so `@/learn/notes` means resources/js/learn/notes.',
        layer: 'tooling',
        touch: 0,
        php: 'tsconfig.json: same.',
    },
    'vite.config.ts': {
        title: 'Frontend build configuration',
        summary:
            'Vite bundles the React code. Plugins add Laravel, Inertia, React, Tailwind and WGSL shader support. Also holds lint and format rules for `npm run check`.',
        layer: 'tooling',
        touch: 1,
        php: 'vite.config.js: same role.',
    },

    // ── Hidden folders ────────────────────────────────────────────────────────
    '.agents': {
        title: 'AI agent skills',
        summary:
            'Skills are focused guides an AI assistant loads when it works on one area, such as queues or the frontend. Worth reading yourself: they are short and accurate for this framework version.',
        layer: 'agents',
        touch: 0,
    },
    '.agents/skills': {
        title: 'One folder per skill',
        summary: 'Each skill has a SKILL.md with a description, conventions and pitfalls for its topic.',
        layer: 'agents',
        touch: 0,
    },
    '.agents/skills/writing-laravel-rust-apps/scripts': {
        title: 'Helper scripts for agents',
        summary: 'Small shell scripts a skill can run.',
        layer: 'agents',
        touch: 0,
    },
    '.agents/skills/writing-laravel-rust-apps/scripts/docs-path.sh': {
        title: 'Finds the installed framework docs',
        summary:
            'Prints the folder where the Markdown docs for your exact `laravel-rust` version live, inside Cargo’s download cache.',
        layer: 'agents',
        touch: 0,
    },
    '.cargo': {
        title: 'Cargo settings for this project',
        summary: 'Project-level configuration for Cargo, Rust’s build tool and package manager.',
        layer: 'tooling',
        touch: 0,
    },
    '.cargo/config.toml': {
        title: 'Shared build cache',
        summary:
            'Points Cargo’s intermediate build files at a cache shared across projects, so dependencies are compiled once. That is why the extra target/queue folder costs almost nothing.',
        layer: 'tooling',
        touch: 0,
        php: 'No real equivalent. Closest is composer’s cache directory.',
    },
    '.github': {
        title: 'GitHub settings',
        summary: 'Only used if the project lives on GitHub.',
        layer: 'tooling',
        touch: 0,
    },
    '.github/workflows': {
        title: 'GitHub Actions workflows',
        summary: 'Automated jobs GitHub runs on every push and pull request.',
        layer: 'tooling',
        touch: 0,
    },
    '.github/workflows/ci.yml': {
        title: 'Continuous integration',
        summary:
            'On each push: checks formatting, runs clippy (Rust’s linter) with warnings as errors, runs the tests against a real Postgres, then typechecks, lints and builds the frontend.',
        layer: 'tooling',
        touch: 1,
        php: 'Same idea as the workflows in a PHP Laravel repo.',
    },

    // ── src: the Rust backend ────────────────────────────────────────────────
    src: {
        title: 'The Rust backend',
        summary:
            'All server code. The folders inside mirror PHP Laravel’s app/, routes/ and config/, gathered in one place.',
        layer: 'backend',
        touch: 3,
        php: 'app/ + routes/ + config/ + bootstrap/',
    },
    'src/main.rs': {
        title: 'Where the program starts',
        summary:
            '`fn main()` calls `app::configure().run()`. The same program is your web server and your artisan: run with no arguments it serves HTTP; run as `queue:work` or `migrate` it runs that command. It also swaps in mimalloc, a faster memory allocator.',
        layer: 'backend',
        touch: 0,
        php: 'public/index.php and the artisan file, combined.',
        concept: {
            name: 'Binary and library',
            text: 'main.rs is a tiny binary crate. Everything else lives in the library crate rooted at lib.rs, called `app`. Tests import the library, so they test the same code the server runs.',
        },
    },
    'src/lib.rs': {
        title: 'The root of your app’s code',
        summary:
            'Declares the top-level modules: app, config, console, events, http, jobs, listeners, models, routes, seeders, testing. Add a new top-level folder and you must add a `mod` line here.',
        layer: 'backend',
        touch: 2,
        php: 'Composer’s PSR-4 autoloading, except explicit: nothing loads unless it is named here.',
        concept: modDeclarations,
    },
    'src/app.rs': {
        title: 'How the app is assembled',
        summary:
            '`Application::configure()` wires everything: compiled-in migrations, session login for the User model, the route files plus the `/up` health check, and middleware for web routes.',
        layer: 'backend',
        touch: 2,
        php: 'bootstrap/app.php: almost line for line.',
        concept: {
            name: 'Builder pattern',
            text: 'Each `.with_…()` call returns the builder so the next can chain on. Rust code uses this instead of big config arrays.',
        },
    },
    'src/testing.rs': {
        title: 'Test-mode configuration',
        summary:
            'Builds the app for tests: fast in-memory cache and sessions, a `sync` queue so jobs run immediately, and `refresh_database()` for a clean database in every test.',
        layer: 'tests',
        touch: 1,
        php: 'phpunit.xml’s <env> values plus the RefreshDatabase trait.',
    },
    'src/config': {
        title: 'Typed configuration',
        summary:
            'Each file defines one config section as a Rust struct, filled from .env. A typo in a setting name is a compile error, not a silent null.',
        layer: 'backend',
        touch: 1,
        php: 'config/*.php',
    },
    'src/config/mod.rs': {
        title: 'Declares the config files',
        summary: 'Three `mod` lines that include cors.rs, database.rs and services.rs.',
        layer: 'backend',
        touch: 1,
        concept: modDeclarations,
    },
    'src/config/cors.rs': {
        title: 'Cross-origin rules',
        summary: 'Lets browsers on other domains call routes under api/*.',
        layer: 'backend',
        touch: 1,
        php: 'config/cors.php',
    },
    'src/config/database.rs': {
        title: 'Database connections',
        summary:
            'Starts from DB_CONNECTION and DATABASE_URL in .env. Add more named connections here if you need them.',
        layer: 'backend',
        touch: 1,
        php: 'config/database.php',
    },
    'src/config/services.rs': {
        title: 'Third-party service credentials',
        summary: 'An example Sentry section. `#[env("SENTRY_DSN")]` fills the field from .env.',
        layer: 'backend',
        touch: 1,
        php: 'config/services.php',
    },
    'src/console': {
        title: 'Commands and the schedule',
        summary: 'Your own CLI commands, and what runs on a timer.',
        layer: 'backend',
        touch: 2,
        php: 'routes/console.php + app/Console/Commands',
    },
    'src/console/mod.rs': {
        title: 'The task schedule',
        summary: 'Runs the `inspire` command every hour. `laravel schedule:work` keeps the scheduler running.',
        layer: 'backend',
        touch: 2,
        php: 'The Schedule calls in routes/console.php.',
    },
    'src/console/inspire.rs': {
        title: 'An example command',
        summary:
            '`#[command("inspire")]` turns this function into `laravel inspire`, which prints a quote. Nothing to register: the attribute is enough.',
        layer: 'backend',
        touch: 1,
        php: 'php artisan inspire',
        concept: {
            name: 'Attributes',
            text: 'Lines like `#[command(...)]` are macros. They generate code when you compile: the Rust equivalent of Laravel’s magic, except the compiler checks it.',
        },
    },
    'src/events': {
        title: 'Events',
        summary: 'Structs announcing that something happened, such as OrderPlaced.',
        layer: 'backend',
        touch: 2,
        php: 'app/Events',
    },
    'src/events/mod.rs': {
        title: 'An example event',
        summary: '`ExampleEvent` carries one `id`. `#[derive(Event)]` makes it dispatchable.',
        layer: 'backend',
        touch: 2,
        php: 'app/Events/ExampleEvent.php',
    },
    'src/listeners': {
        title: 'Listeners',
        summary: 'Functions that react to events. Found automatically by their `#[listener]` attribute.',
        layer: 'backend',
        touch: 2,
        php: 'app/Listeners',
    },
    'src/listeners/mod.rs': {
        title: 'An example listener',
        summary: 'Logs a line whenever ExampleEvent is dispatched. The parameter type decides which event it hears.',
        layer: 'backend',
        touch: 2,
        php: 'app/Listeners/…: no EventServiceProvider wiring needed.',
    },
    'src/http': {
        title: 'Everything about web requests',
        summary: 'Handlers that answer requests, and middleware that runs around them.',
        layer: 'backend',
        touch: 3,
        php: 'app/Http',
    },
    'src/http/mod.rs': {
        title: 'Declares handlers and middleware',
        summary: 'Two `pub mod` lines.',
        layer: 'backend',
        touch: 0,
        concept: modDeclarations,
    },
    'src/http/handlers': {
        title: 'Handlers (controllers)',
        summary:
            'Plain async functions that take a request’s inputs and return a response: a page, JSON or a redirect. Grouped by resource, using index, show, create, store, edit, update and destroy.',
        layer: 'backend',
        touch: 3,
        php: 'app/Http/Controllers',
    },
    'src/http/handlers/mod.rs': {
        title: 'Lists the handler modules',
        summary: 'One `pub mod` line per handler file. Add one each time you create a handler.',
        layer: 'backend',
        touch: 2,
        concept: modDeclarations,
    },
    'src/http/handlers/welcome.rs': {
        title: 'The home page handler',
        summary:
            'Picks the page for /: the course page "Learn/Home" while lessons are on, the "Welcome" splash when `LESSONS=false` turns them off. `inertia::render("Learn/Home", …)` maps to resources/js/pages/Learn/Home.tsx.',
        layer: 'backend',
        touch: 2,
        php: "return Inertia::render('Learn/Home') in a controller.",
    },
    'src/http/handlers/test_job.rs': {
        title: 'Dispatches the test job',
        summary:
            'Handles POST /api/test-job: pushes a TestJob onto the queue and returns its ID as JSON. `.await?` waits for the push and returns early on error.',
        layer: 'backend',
        touch: 1,
        php: 'TestJob::dispatch(...) in a controller.',
        concept: {
            name: 'The ? operator',
            text: '`something().await?` means: if this failed, stop and return the error now. Rust’s replacement for exceptions bubbling up.',
        },
    },
    'src/http/handlers/learn': {
        title: 'This lesson’s handlers',
        summary: 'The server side of the page you are looking at.',
        layer: 'backend',
        touch: 1,
    },
    'src/http/handlers/learn/mod.rs': {
        title: 'Shared code for the lesson handlers',
        summary:
            'Declares each lesson’s module, decides whether the lessons are on (`LESSONS`, or everywhere but production when unset), and reads the project files the lessons show.',
        layer: 'backend',
        touch: 1,
        concept: modDeclarations,
    },
    'src/http/handlers/learn/structure.rs': {
        title: 'Reads the project for this page',
        summary:
            'Walks the project folder on a background thread with `task::spawn_blocking`, skips target/ and node_modules/, hides .env, and sends the files to this page as Inertia props. Returns 404 when the lessons are off.',
        layer: 'backend',
        touch: 1,
        concept: {
            name: 'Structs and Serialize',
            text: '`ProjectFile` is a struct: named, typed fields instead of an associative array. `#[derive(Serialize)]` generates the code that turns it into JSON.',
        },
    },
    'src/http/middleware': {
        title: 'Middleware',
        summary: 'Code that runs before and after handlers, such as auth checks and shared page data.',
        layer: 'backend',
        touch: 1,
        php: 'app/Http/Middleware',
    },
    'src/http/middleware/mod.rs': {
        title: 'An example middleware',
        summary:
            '`example_middleware` passes every request straight on with `next.run(request)`. Put code before or after that line to act on requests or responses.',
        layer: 'backend',
        touch: 1,
        php: 'A middleware class’s handle($request, $next).',
    },
    'src/http/middleware/handle_inertia_requests.rs': {
        title: 'Data shared with every page',
        summary:
            '`share` adds the app name and a flash status message to every page’s props. `error_page` tells Inertia to render errors with Error.tsx.',
        layer: 'backend',
        touch: 1,
        php: 'app/Http/Middleware/HandleInertiaRequests.php: same name, same job.',
        concept: {
            name: 'Traits',
            text: '`impl inertia::Middleware for HandleInertiaRequests` implements a trait: Rust’s version of implementing an interface.',
        },
    },
    'src/jobs': {
        title: 'Queued jobs',
        summary: 'Work that runs later on a queue worker instead of during the request.',
        layer: 'backend',
        touch: 2,
        php: 'app/Jobs',
    },
    'src/jobs/mod.rs': {
        title: 'Declares and re-exports the jobs',
        summary:
            '`mod test_job;` includes the file privately, and `pub use test_job::TestJob;` re-exports the struct, so other code writes `crate::jobs::TestJob`.',
        layer: 'backend',
        touch: 2,
        concept: modDeclarations,
    },
    'src/jobs/test_job.rs': {
        title: 'The test job',
        summary:
            'A struct holding the job’s data plus a `#[job]` impl with `handle`. When a worker runs it, it logs its text, ID and attempt number.',
        layer: 'backend',
        touch: 2,
        php: 'A class implementing ShouldQueue with a handle() method.',
        concept: {
            name: 'Owned data',
            text: 'The job stores a `String`, not a borrowed `&str`: queued data must own its contents because it outlives the request that created it.',
        },
    },
    'src/models': {
        title: 'Models',
        summary: 'Structs mapped to database tables, with their factories in the same file.',
        layer: 'backend',
        touch: 3,
        php: 'app/Models + database/factories',
    },
    'src/models/mod.rs': {
        title: 'Declares and re-exports the models',
        summary: 'Includes user.rs and re-exports User and UserFactory.',
        layer: 'backend',
        touch: 2,
        concept: modDeclarations,
    },
    'src/models/user.rs': {
        title: 'The User model and its factory',
        summary:
            '`#[model]` maps the struct to the users table: each field is a column. `Option<Timestamp>` is a nullable column. `#[serde(skip)]` keeps the password hash out of JSON. The factory below makes fake users for tests and seeding.',
        layer: 'backend',
        touch: 3,
        php: 'app/Models/User.php + database/factories/UserFactory.php',
        concept: {
            name: 'Option instead of null',
            text: '`Option<T>` is either `Some(value)` or `None`. The compiler makes you handle `None`, so a missing value can’t surprise you at runtime.',
        },
    },
    'src/routes': {
        title: 'Route files',
        summary: 'Map URLs to handlers.',
        layer: 'backend',
        touch: 3,
        php: 'routes/',
    },
    'src/routes/mod.rs': {
        title: 'Declares the route files',
        summary: 'Includes api.rs, channels.rs and web.rs.',
        layer: 'backend',
        touch: 0,
        concept: modDeclarations,
    },
    'src/routes/web.rs': {
        title: 'Web routes',
        summary:
            'Browser routes with sessions, cookies and CSRF protection. `/` shows the welcome page, `/learn/structure` this page, and `fallback` returns 404 for anything else.',
        layer: 'backend',
        touch: 3,
        php: 'routes/web.php',
    },
    'src/routes/api.rs': {
        title: 'API routes',
        summary:
            'Stateless JSON routes, automatically prefixed with /api: `GET /api/version` and `POST /api/test-job`.',
        layer: 'backend',
        touch: 2,
        php: 'routes/api.php',
    },
    'src/routes/channels.rs': {
        title: 'Broadcast channel rules',
        summary: 'Decides who may listen on private real-time channels. This example allows everyone.',
        layer: 'backend',
        touch: 1,
        php: 'routes/channels.php',
    },

    // ── content ───────────────────────────────────────────────────────────────
    content: {
        title: 'Written content',
        summary:
            'The guides and references (cheat sheet, glossary, guides for Rust, JavaScript and Python developers, the infrastructure page, production readiness and migrating from PHP) as JSON, compiled into the app with `include_str!`.',
        layer: 'frontend',
        touch: 2,
    },
    'content/guides': {
        title: 'One file per guide',
        summary:
            'Each holds a page’s search title and description, its blocks of content, and its questions. src/http/handlers/learn/guides.rs serves them and src/seo.rs turns them into head tags.',
        layer: 'frontend',
        touch: 2,
    },

    // ── database ──────────────────────────────────────────────────────────────
    database: {
        title: 'Database definitions',
        summary: 'Migrations, an optional schema dump and seeders.',
        layer: 'database',
        touch: 2,
        php: 'database/: same folder.',
    },
    'database/migrations': {
        title: 'Migrations',
        summary:
            'Each file is one change to the database structure, applied in filename order by `laravel migrate`. They are compiled into the program by `migrations!("database/migrations")` in src/app.rs. They only go forward: there is no down() or rollback.',
        layer: 'database',
        touch: 2,
        php: 'database/migrations, without down().',
    },
    'database/migrations/0001_01_01_000000_create_users_table.rs': {
        title: 'Creates users and sessions',
        summary:
            'Uses the schema builder: `table.id()`, `table.string("email").unique()`, `table.timestamps()`. Very close to PHP’s Blueprint.',
        layer: 'database',
        touch: 1,
        php: '0001_01_01_000000_create_users_table.php',
    },
    'database/migrations/0001_01_01_000001_create_cache_table.rs': {
        title: 'Creates the cache tables',
        summary: 'One macro, `laravel::cache::tables!()`, generates the tables the database cache driver needs.',
        layer: 'database',
        touch: 0,
        php: '0001_01_01_000001_create_cache_table.php',
    },
    'database/migrations/0001_01_01_000002_create_jobs_table.rs': {
        title: 'Creates the queue tables',
        summary:
            '`laravel::queue::tables!()` creates jobs, failed_jobs and the job-batch tables. Your TestJob waits in `jobs` until the worker takes it.',
        layer: 'database',
        touch: 0,
        php: '0001_01_01_000002_create_jobs_table.php',
    },
    'database/schema': {
        title: 'Squashed schema (empty)',
        summary:
            'Once you have many migrations you can squash them into one schema file here, so fresh databases build faster. The .gitkeep file only exists so git keeps the empty folder.',
        layer: 'database',
        touch: 0,
        php: 'database/schema (php artisan schema:dump).',
    },
    'database/seeders': {
        title: 'Seeders',
        summary: 'Code that fills the database with sample data.',
        layer: 'database',
        touch: 2,
        php: 'database/seeders',
    },
    'database/seeders/mod.rs': {
        title: 'The default seeder',
        summary:
            'Creates a "Test User" through the factory. Run it with `laravel db:seed`. It lives outside src/, so lib.rs includes it with a `#[path = …]` attribute.',
        layer: 'database',
        touch: 2,
        php: 'database/seeders/DatabaseSeeder.php',
        concept: {
            name: '#[path] attribute',
            text: 'Normally a module’s file must sit where Rust expects. `#[path = "../database/seeders/mod.rs"]` overrides that, which is how a folder outside src/ joins the app.',
        },
    },

    // ── resources: the frontend ───────────────────────────────────────────────
    resources: {
        title: 'The React frontend',
        summary: 'Everything Vite bundles for the browser, plus the one HTML template.',
        layer: 'frontend',
        touch: 3,
        php: 'resources/: same folder.',
    },
    'resources/css': { title: 'Styles', summary: 'Tailwind CSS entry point.', layer: 'frontend', touch: 1 },
    'resources/css/app.css': {
        title: 'Tailwind setup',
        summary:
            'Imports Tailwind v4, tells it which folders to scan for class names, and sets the fonts. Tailwind v4 has no tailwind.config.js: theme settings go here.',
        layer: 'frontend',
        touch: 1,
        php: 'resources/css/app.css: same.',
    },
    'resources/images': {
        title: 'Images',
        summary: 'The Laravel logo and the sky picture used by the welcome page.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js': {
        title: 'React and TypeScript code',
        summary: 'Pages, plus folders of supporting code such as welcome/ and learn/.',
        layer: 'frontend',
        touch: 3,
        php: 'resources/js: same.',
    },
    'resources/js/app.tsx': {
        title: 'Frontend entry point',
        summary:
            'Starts Inertia, which loads the React page named by the server. In development it also reloads the page when the Rust server restarts.',
        layer: 'frontend',
        touch: 1,
        php: 'resources/js/app.tsx: same.',
    },
    'resources/js/pages': {
        title: 'Pages',
        summary:
            'One React component per screen. The name passed to `inertia::render` is a path in this folder: "Learn/Structure" means pages/Learn/Structure.tsx.',
        layer: 'frontend',
        touch: 3,
        php: 'resources/js/pages: same.',
    },
    'resources/js/pages/Error.tsx': {
        title: 'Error page',
        summary: 'Shows a status code and message, for example 404. Chosen by HandleInertiaRequests::error_page.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/pages/Welcome.tsx': {
        title: 'The home page without the lessons',
        summary:
            'The starter splash, shown on / only when `LESSONS=false` turns the lessons off. It draws a WebGPU landscape and links to Notes.',
        layer: 'frontend',
        touch: 2,
        php: 'resources/js/pages/Welcome.tsx: same.',
    },
    'resources/js/pages/Learn/Home.tsx': {
        title: 'The course home page',
        summary: 'What you see on / while the lessons are on: the eight lessons and a link to Notes.',
        layer: 'frontend',
        touch: 2,
        php: 'resources/js/pages/Welcome.tsx in a fresh PHP Laravel app.',
    },
    'resources/js/pages/Learn': {
        title: 'Lesson pages',
        summary: 'Pages for these lessons.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/pages/Learn/Structure.tsx': {
        title: 'This page',
        summary: 'Receives `files` from structure.rs and draws the map, the tree and this panel.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/learn': {
        title: 'Code behind the lessons',
        summary: 'Components and data used by the lesson pages.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/learn/notes.ts': {
        title: 'The explanations you are reading',
        summary:
            'Every title, summary and PHP comparison on this page, keyed by file path. Edit it to add your own notes.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/learn/project.ts': {
        title: 'Tree and connection logic',
        summary:
            'Builds the folder tree, works out which `mod` lines include each Rust file, and finds where other files mention it.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/learn/FileTree.tsx': {
        title: 'The file tree component',
        summary: 'The clickable, colour-coded tree on the left.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/learn/FileDetail.tsx': {
        title: 'The detail panel component',
        summary: 'This panel: notes, connections and source.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/learn/AppMap.tsx': {
        title: 'The overview map',
        summary: 'The colour-coded cards and the bar showing where the code lives.',
        layer: 'frontend',
        touch: 1,
    },
    'resources/js/welcome': {
        title: 'Welcome page effects',
        summary: 'The WebGPU landscape on the live site’s Welcome page.',
        layer: 'frontend',
        touch: 0,
    },
    'resources/js/welcome/terrain.ts': {
        title: 'Runs the landscape shader',
        summary: 'Sets up WebGPU and draws terrain.wgsl onto the welcome page’s canvas.',
        layer: 'frontend',
        touch: 0,
    },
    'resources/js/welcome/terrain.wgsl': {
        title: 'The landscape shader',
        summary: 'WGSL is the language for programs that run on the graphics card. Decoration only.',
        layer: 'frontend',
        touch: 0,
    },
    'resources/views': {
        title: 'HTML templates',
        summary: 'Just one: the shell every page loads into.',
        layer: 'frontend',
        touch: 1,
        php: 'resources/views',
    },
    'resources/views/app.html': {
        title: 'The root HTML page',
        summary:
            'Loads the fonts and Vite’s assets, then `{{ inertia }}` marks where React mounts. Uses MiniJinja syntax: `{{ … }}` prints a value, like Blade.',
        layer: 'frontend',
        touch: 1,
        php: 'resources/views/app.blade.php',
    },

    // ── tests ─────────────────────────────────────────────────────────────────
    tests: {
        title: 'Feature tests',
        summary:
            'Each file is compiled as its own small program that imports your app as `app::`. `#[laravel::test]` gives each test a fresh app. Run them with `cargo test`.',
        layer: 'tests',
        touch: 3,
        php: 'tests/Feature',
    },
    'tests/api.rs': {
        title: 'Tests the API',
        summary: 'Checks that GET /api/version returns the framework version as JSON.',
        layer: 'tests',
        touch: 2,
    },
    'tests/welcome.rs': {
        title: 'Tests the home page',
        summary: 'Checks that GET / responds with 200 OK.',
        layer: 'tests',
        touch: 2,
    },
    'tests/test_job.rs': {
        title: 'Tests the test job',
        summary:
            'One test fakes the queue and checks the endpoint pushed exactly one TestJob. The other runs the job directly and expects success.',
        layer: 'tests',
        touch: 2,
        php: 'Queue::fake() and Queue::assertPushed(...)',
    },
    'tests/learn.rs': {
        title: 'Tests this page',
        summary:
            'Checks that /learn redirects, that the page receives the source of src/app.rs, and that .env stays hidden.',
        layer: 'tests',
        touch: 1,
    },

    // ── runtime and generated ─────────────────────────────────────────────────
    public: {
        title: 'Public web root',
        summary: 'Files served as-is at the site root, such as /favicon.ico.',
        layer: 'runtime',
        touch: 1,
        php: 'public/: same, minus index.php.',
    },
    'public/favicon.ico': { title: 'Browser tab icon', summary: 'Served at /favicon.ico.', layer: 'runtime', touch: 1 },
    'public/build': {
        title: 'Built frontend assets',
        summary:
            'Written by `npm run build`: the bundled, minified JavaScript and CSS the live site serves. Never edit, never commit; `laravel dev` serves from Vite instead.',
        layer: 'generated',
        touch: 0,
        php: 'public/build: same.',
    },
    'public/hot': {
        title: 'Vite dev-server marker',
        summary:
            'Written while `laravel dev` runs, holding Vite’s address, so pages load assets live from Vite. Deleted when Vite stops.',
        layer: 'generated',
        touch: 0,
        php: 'public/hot: same.',
    },
    storage: {
        title: 'Runtime storage',
        summary: 'Files the app writes while it runs.',
        layer: 'runtime',
        touch: 0,
        php: 'storage/',
    },
    'storage/app': {
        title: 'App files',
        summary: 'Uploaded files, and here the SQLite database.',
        layer: 'runtime',
        touch: 0,
        php: 'storage/app',
    },
    'storage/app/database.sqlite': {
        title: 'Your SQLite database',
        summary:
            'The whole database in one file, created by `laravel migrate`. Open it with any SQLite viewer. Not committed.',
        layer: 'runtime',
        touch: 0,
        php: 'database/database.sqlite',
    },
    'storage/logs': {
        title: 'Log files',
        summary: 'Empty here: in development, logs go to the terminal (LOG_CHANNEL=stderr in .env).',
        layer: 'runtime',
        touch: 0,
        php: 'storage/logs',
    },
    target: {
        title: 'Compiled output',
        summary:
            'Where Cargo puts the built program (target/debug/example-app.exe) and build data. Huge, disposable, never committed. target/queue and target/test are separate copies so the queue worker and tests don’t fight the server over the .exe on Windows.',
        layer: 'generated',
        touch: 0,
        php: 'No equivalent: PHP isn’t compiled.',
    },
    node_modules: {
        title: 'Downloaded JS packages',
        summary: 'Installed by npm from package.json. Never edit, never commit.',
        layer: 'generated',
        touch: 0,
        php: 'node_modules: same.',
    },
};

const fallbacks: [prefix: string, note: (name: string) => Note][] = [
    [
        '.agents/skills/',
        (name) => ({
            title: name === 'SKILL.md' ? 'A skill guide' : `Skill: ${name}`,
            summary:
                'Read by AI assistants before working on this topic. Also a short, accurate primer for you, written for this framework version.',
            layer: 'agents',
            touch: 0,
        }),
    ],
    [
        'resources/images/',
        (name) => ({ title: name, summary: 'An image imported by a page.', layer: 'frontend', touch: 1 }),
    ],
    [
        'storage/',
        () => ({
            title: 'Keeps the folder in git',
            summary: 'Ignores everything in the folder except itself, so the folder exists after a fresh clone.',
            layer: 'runtime',
            touch: 0,
        }),
    ],
    [
        'database/schema/',
        () => ({
            title: 'Keeps the empty folder in git',
            summary: 'Git doesn’t track empty folders. This empty file keeps it.',
            layer: 'database',
            touch: 0,
        }),
    ],
];

const layerByTopFolder: Record<string, Layer> = {
    src: 'backend',
    resources: 'frontend',
    database: 'database',
    tests: 'tests',
    storage: 'runtime',
    public: 'runtime',
    '.agents': 'agents',
    target: 'generated',
    node_modules: 'generated',
};

export function noteFor(path: string): Note {
    const name = path.split('/').pop() ?? path;
    const exact = notes[path];
    if (exact) return exact;

    for (const [prefix, note] of fallbacks) {
        if (path.startsWith(prefix)) return note(name);
    }

    return {
        title: name,
        summary: 'No notes for this file yet. Add some in resources/js/learn/notes.ts.',
        layer: layerByTopFolder[path.split('/')[0]] ?? 'tooling',
        touch: 1,
    };
}

export const readingOrder: { path: string; step: string }[] = [
    { path: 'src/main.rs', step: 'The program starts' },
    { path: 'src/app.rs', step: 'The app is assembled' },
    { path: 'src/routes/web.rs', step: 'A URL picks a handler' },
    { path: 'src/http/handlers/welcome.rs', step: 'The handler answers' },
    { path: 'resources/js/pages/Learn/Home.tsx', step: 'React draws the page' },
    { path: 'src/models/user.rs', step: 'Data is modelled' },
    { path: 'database/migrations/0001_01_01_000000_create_users_table.rs', step: 'Tables are created' },
    { path: 'tests/welcome.rs', step: 'It’s all tested' },
];
