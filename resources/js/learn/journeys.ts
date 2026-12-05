export type Station = 'browser' | 'kernel' | 'router' | 'middleware' | 'handler' | 'worker';

export const stations: { id: Station; label: string; sub: string }[] = [
    { id: 'browser', label: 'Browser', sub: 'or any client' },
    { id: 'kernel', label: 'Kernel', sub: 'global middleware' },
    { id: 'router', label: 'Router', sub: 'src/routes' },
    { id: 'middleware', label: 'Route middleware', sub: 'web or api group' },
    { id: 'handler', label: 'Handler', sub: 'your code' },
    { id: 'worker', label: 'Queue worker', sub: 'separate process' },
];

export interface Stage {
    station: Station;
    /** Which way the packet travels: the request going in, or the response coming back. */
    direction: 'in' | 'out';
    title: string;
    body: string;
    php?: string;
    /** A list of things that happen here, shown as chips. */
    steps?: string[];
    /** A file to show, and text to find in it; the matching line is highlighted. */
    code?: { file: string; find: string };
}

export interface Journey {
    id: string;
    label: string;
    method: 'GET' | 'POST';
    url: string;
    blurb: string;
    /** What the live request sends: `inertia` asks for the JSON a later page visit receives. */
    live: { headers?: 'inertia' | 'json'; note: string };
    stages: Stage[];
}

const kernel: Stage = {
    station: 'kernel',
    direction: 'in',
    title: 'The kernel takes the request',
    body: 'The app is already running: it started once, when you ran `laravel dev`, and every request shares it. The kernel gives this request an ID and a context, then runs the global middleware that apply to every request.',
    php: 'Very different: PHP starts the whole framework from scratch for every request, in public/index.php, and throws it away afterwards.',
    steps: ['SecurityHeaders', 'TrustHosts', 'HandleCors', 'SpoofMethods', 'TrimStrings', 'ConvertEmptyStringsToNull'],
    code: { file: 'src/main.rs', find: 'configure().run()' },
};

const kernelOut = (status: string): Stage => ({
    station: 'kernel',
    direction: 'out',
    title: 'The kernel logs it and sends it',
    body: `It writes the line you see in the \`laravel dev\` terminal, method, status and time, such as \`${status}\`, then sends the response. If anything panicked on the way, the kernel turned it into an error response, so one bad request never takes the server down.`,
    php: 'Like the end of public/index.php: $response->send() and $kernel->terminate().',
});

export const journeys: Journey[] = [
    {
        id: 'page',
        label: 'Open the home page',
        method: 'GET',
        url: '/',
        blurb: 'A browser visit to a page: the full trip through sessions, Inertia and React.',
        live: {
            headers: 'inertia',
            note: 'Sent with the X-Inertia header, so you see the JSON that later visits receive instead of the full HTML.',
        },
        stages: [
            {
                station: 'browser',
                direction: 'in',
                title: 'The browser asks for /',
                body: 'You type the address and press Enter. The browser sends `GET /` with headers and any cookies it holds for this site. On this first visit there is no `X-Inertia` header, so the server will answer with a full HTML page.',
                php: 'Identical: the request is the same whatever language answers it.',
            },
            kernel,
            {
                station: 'router',
                direction: 'in',
                title: 'The router finds the route',
                body: 'The router checks the routes from your route files. `/` matches the first line in web.rs, which points at the `welcome::show` handler. Because it is in web.rs, the request will run the web middleware group.',
                php: "Route::get('/', ...) in routes/web.php.",
                code: { file: 'src/routes/web.rs', find: 'route.get("/",' },
            },
            {
                station: 'middleware',
                direction: 'in',
                title: 'The web middleware run, in order',
                body: 'First Laravel’s own: decrypt cookies, load the session, check the CSRF token on forms. Then the two your app adds in app.rs: HandleInertiaRequests and example_middleware. Each one runs its code, then passes the request on with `next.run(request)`.',
                php: "The 'web' middleware group in bootstrap/app.php.",
                steps: [
                    'EncryptCookies',
                    'StartSession',
                    'PreventRequestForgery',
                    'HandleInertiaRequests',
                    'example_middleware',
                ],
                code: { file: 'src/app.rs', find: 'web.append' },
            },
            {
                station: 'handler',
                direction: 'in',
                title: 'The handler answers',
                body: 'Your code finally runs. It doesn’t build HTML: it names a React page and the data it needs. Here that’s "Learn/Home", the course page; the live site, where the lessons are off, gets "Welcome" instead. That pair of page name and data is an Inertia page.',
                php: "return Inertia::render('Learn/Home') in a controller.",
                code: { file: 'src/http/handlers/welcome.rs', find: 'inertia::render' },
            },
            {
                station: 'middleware',
                direction: 'out',
                title: 'Back out through the middleware',
                body: 'The response travels back through the same middleware in reverse. HandleInertiaRequests adds the props every page shares, `name` and `status`, and because this was not an Inertia request it wraps the page in the root HTML template. The session is saved on the way out.',
                php: 'HandleInertiaRequests::share() and the app.blade.php root view.',
                code: { file: 'src/http/middleware/handle_inertia_requests.rs', find: 'props! {' },
            },
            kernelOut('GET 200 / 12ms'),
            {
                station: 'browser',
                direction: 'out',
                title: 'React draws the page',
                body: 'The HTML arrives with the page data embedded. It loads the JavaScript from Vite, `createInertiaApp` reads the data, loads pages/Learn/Home.tsx and React renders it with its props. From now on, clicking an Inertia <Link> fetches only the next page’s JSON.',
                php: 'Identical: the frontend half is the same React + Inertia code.',
                code: { file: 'resources/js/app.tsx', find: 'createInertiaApp' },
            },
        ],
    },
    {
        id: 'api',
        label: 'Call the API',
        method: 'GET',
        url: '/api/version',
        blurb: 'A JSON request: no session, no React, the shortest trip.',
        live: { headers: 'json', note: 'A plain JSON request, like a mobile app or another server would make.' },
        stages: [
            {
                station: 'browser',
                direction: 'in',
                title: 'A client asks for JSON',
                body: 'Any program can call an API: a browser’s fetch(), a phone app, curl. It sends `GET /api/version`.',
                php: 'Identical.',
            },
            {
                ...kernel,
                body: 'Same shared, already-running app. Among the global middleware, HandleCors matters here: cors.rs allows other websites to call paths under api/*.',
                code: { file: 'src/config/cors.rs', find: 'paths:' },
            },
            {
                station: 'router',
                direction: 'in',
                title: 'The router finds the API route',
                body: 'Routes in api.rs get the /api prefix automatically, so `/version` here answers `/api/version`. This route has no separate handler file: a short closure is enough.',
                php: "Route::get('/version', ...) in routes/api.php.",
                code: { file: 'src/routes/api.rs', find: 'route.get("/version"' },
            },
            {
                station: 'middleware',
                direction: 'in',
                title: 'The api group: empty',
                body: 'The api middleware group has nothing in it until you add something. No cookies, no session, no CSRF check: API routes are stateless. That is why they need their own authentication, such as tokens, before they do anything sensitive.',
                php: "The 'api' group: also stateless.",
            },
            {
                station: 'handler',
                direction: 'in',
                title: 'The closure returns JSON',
                body: '`Json(json!({ ... }))` builds the response directly: an object with the framework version.',
                php: 'return response()->json([...]);',
                code: { file: 'src/routes/api.rs', find: 'Json(json!' },
            },
            kernelOut('GET 200 /api/version 1ms'),
            {
                station: 'browser',
                direction: 'out',
                title: 'The client gets plain JSON',
                body: 'No HTML, no React: the client decides what to do with the data.',
            },
        ],
    },
    {
        id: 'job',
        label: 'Queue a job',
        method: 'POST',
        url: '/api/test-job',
        blurb: 'The request answers at once; the real work happens later, in another process.',
        live: {
            headers: 'json',
            note: 'This really dispatches a TestJob. Watch the queue line in the `laravel dev` terminal.',
        },
        stages: [
            {
                station: 'browser',
                direction: 'in',
                title: 'A client posts to the endpoint',
                body: 'A `POST /api/test-job` with no body.',
            },
            kernel,
            {
                station: 'router',
                direction: 'in',
                title: 'The router matches the POST route',
                body: 'The method counts as well as the path: only POST requests match this line.',
                php: "Route::post('/test-job', ...) in routes/api.php.",
                code: { file: 'src/routes/api.rs', find: 'route.post("/test-job"' },
            },
            {
                station: 'middleware',
                direction: 'in',
                title: 'No middleware: anyone can call it',
                body: 'The api group is empty, so no CSRF token is needed and nobody has to log in. Fine for a sandbox; a real app would add authentication here.',
            },
            {
                station: 'handler',
                direction: 'in',
                title: 'The handler dispatches the job',
                body: '`.dispatch().await?` stores the job as a row in the `jobs` table and returns its ID. It does not run the job: that takes a few milliseconds instead of however long the work takes.',
                php: 'TestJob::dispatch(...);',
                code: { file: 'src/http/handlers/test_job.rs', find: '.dispatch()' },
            },
            kernelOut('POST 200 /api/test-job 12ms'),
            {
                station: 'browser',
                direction: 'out',
                title: 'The client has its answer',
                body: 'It receives `{ dispatched, job_id }` straight away, while the job is still waiting in the table.',
            },
            {
                station: 'worker',
                direction: 'in',
                title: 'Meanwhile, the worker runs the job',
                body: 'A separate process, `queue:work`, started by `laravel dev`, keeps checking the jobs table. It takes the row, rebuilds the TestJob, calls `handle` and deletes the row. Jobs that keep failing end up in the failed_jobs table instead. Lesson 3 goes deeper.',
                php: 'php artisan queue:work.',
                code: { file: 'src/jobs/test_job.rs', find: 'async fn handle' },
            },
        ],
    },
    {
        id: 'missing',
        label: 'Visit a missing page',
        method: 'GET',
        url: '/does-not-exist',
        blurb: 'What happens when nothing matches: the fallback route and the error page.',
        live: { headers: 'inertia', note: 'Sent as an Inertia visit, so you see the error page’s data.' },
        stages: [
            {
                station: 'browser',
                direction: 'in',
                title: 'The browser asks for a page that isn’t there',
                body: '`GET /does-not-exist`.',
            },
            kernel,
            {
                station: 'router',
                direction: 'in',
                title: 'No route matches',
                body: 'The router finds no route. Next it looks for a file with that name in public/, like favicon.ico. None either, so the fallback route in web.rs takes it.',
                php: 'Route::fallback(...) in routes/web.php.',
                code: { file: 'src/routes/web.rs', find: 'route.fallback' },
            },
            {
                station: 'middleware',
                direction: 'in',
                title: 'The web middleware still run',
                body: 'The fallback route lives in web.rs, so the request goes through the web group like any page: cookies, session, Inertia.',
                steps: [
                    'EncryptCookies',
                    'StartSession',
                    'PreventRequestForgery',
                    'HandleInertiaRequests',
                    'example_middleware',
                ],
            },
            {
                station: 'handler',
                direction: 'in',
                title: 'The fallback aborts with 404',
                body: '`laravel::abort(404)` stops with an error. Laravel turns the error into a response, so the middleware see an ordinary 404, not a crash.',
                php: 'abort(404);',
                code: { file: 'src/routes/web.rs', find: 'laravel::abort(404)' },
            },
            {
                station: 'middleware',
                direction: 'out',
                title: 'Inertia renders the error page',
                body: 'On the way out, HandleInertiaRequests sees the error and renders it with the React page named by `error_page`, "Error", passing the status and message as props.',
                code: { file: 'src/http/middleware/handle_inertia_requests.rs', find: 'Some("Error")' },
            },
            kernelOut('GET 404 /does-not-exist 3ms'),
            {
                station: 'browser',
                direction: 'out',
                title: 'React shows the error',
                body: 'Error.tsx draws the status code and message.',
                code: { file: 'resources/js/pages/Error.tsx', find: 'error.status' },
            },
        ],
    },
];
