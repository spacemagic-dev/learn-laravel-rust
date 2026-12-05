export interface Concept {
    id: string;
    title: string;
    idea: string;
    php: string;
    rust: string;
    mistake: { code: string; error: string; meaning: string };
    /** Lines in the app's Rust files that show this concept. */
    pattern: RegExp;
    found: string;
}

export const concepts: Concept[] = [
    {
        id: 'mut',
        title: 'Variables don’t change unless you say so',
        idea: 'A `let` variable is fixed once set. Add `mut` when it needs to change. You read code knowing what can and can’t move.',
        php: '$count = 1;\n$count++;',
        rust: 'let mut count = 1;\ncount += 1;',
        mistake: {
            code: 'let count = 1;\ncount += 1;',
            error: 'error[E0384]: cannot assign twice to immutable variable `count`\nhelp: consider making this binding mutable: `mut count`',
            meaning: 'You changed something you said wouldn’t change. Add `mut`.',
        },
        pattern: /\blet mut\b/,
        found: 'variables declared changeable',
    },
    {
        id: 'struct',
        title: 'Structs instead of arrays',
        idea: 'Where PHP uses an associative array or a class, Rust uses a struct: named fields with fixed types. The compiler knows every field, so typos can’t slip through.',
        php: "$user = ['name' => 'Ada', 'email' => 'ada@example.com'];\necho $user['emial']; // warning, then null",
        rust: 'struct User { name: String, email: String }\n\nlet user = User { name: "Ada".into(), email: "ada@example.com".into() };\nprintln!("{}", user.email);',
        mistake: {
            code: 'println!("{}", user.emial);',
            error: 'error[E0609]: no field `emial` on type `User`\nhelp: a field with a similar name exists: `email`',
            meaning: 'Caught when compiling, not when a user hits the page.',
        },
        pattern: /^\s*(pub )?struct \w+/,
        found: 'structs',
    },
    {
        id: 'option',
        title: 'Option instead of null',
        idea: 'A value that might be missing has the type `Option<T>`: either `Some(value)` or `None`. You can’t use the value until you’ve handled `None`.',
        php: '$user = User::find(1);\necho $user->name; // fatal error if not found',
        rust: 'match User::find(1).await? {\n    Some(user) => println!("{}", user.name),\n    None => println!("no such user"),\n}',
        mistake: {
            code: 'let user = User::find(1).await?;\nprintln!("{}", user.name);',
            error: 'error[E0609]: no field `name` on type `Option<User>`',
            meaning:
                'The compiler won’t let you forget the "not found" case. PHP’s "Attempt to read property on null" can’t happen.',
        },
        pattern: /Option</,
        found: 'places a value may be missing',
    },
    {
        id: 'result',
        title: 'Result and ? instead of exceptions',
        idea: 'Functions that can fail return `Result<T, E>`: `Ok(value)` or `Err(error)`. Writing `?` after a call means "if this failed, return the error now". Every place that can fail is marked with a visible `?`.',
        php: 'try {\n    $user = User::findOrFail($id);\n} catch (ModelNotFoundException $e) {\n    // ...\n}',
        rust: 'async fn show(id: i64) -> laravel::Result<Json<User>> {\n    let user = User::find_or_fail(id).await?;\n    Ok(Json(user))\n}',
        mistake: {
            code: 'let user: User = User::find_or_fail(id).await;',
            error: 'error[E0308]: mismatched types: expected `User`, found `Result<User, Error>`\nhelp: use the `?` operator to extract the `Result<User, Error>` value, propagating a `Result::Err` value to the caller',
            meaning: 'You can’t ignore an error by accident: you either handle it or pass it up with `?`.',
        },
        pattern: /\?(;|\)|,|\.|$)/,
        found: 'uses of ? to pass errors up',
    },
    {
        id: 'ownership',
        title: 'Ownership and borrowing',
        idea: 'The one truly new idea. Every value has exactly one owner, and is freed when its owner goes away: no garbage collector. You can lend it out with `&` or copy it with `.clone()`. Step through it below.',
        php: '$a = "hi";\n$b = $a;      // a copy\necho $a;      // fine',
        rust: 'let a = String::from("hi");\nlet b = a;    // a MOVES into b\nprintln!("{b}");',
        mistake: {
            code: 'let b = a;\nprintln!("{a}");',
            error: 'error[E0382]: borrow of moved value: `a`\nhelp: consider cloning the value if the performance cost is acceptable: `.clone()`',
            meaning: '`a` gave its value away. Borrow it (`&a`) or clone it if you need both.',
        },
        pattern: /\.clone\(\)|&self\b|&str\b|&'static/,
        found: 'borrows and clones',
    },
    {
        id: 'traits',
        title: 'Traits instead of interfaces',
        idea: 'A trait is a set of methods a type promises to have, like an interface. `#[derive(...)]` writes common trait implementations for you.',
        php: 'class Money implements Stringable {\n    public function __toString(): string { ... }\n}',
        rust: 'impl fmt::Display for Money {\n    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result { ... }\n}',
        mistake: {
            code: 'impl fmt::Display for Money {}',
            error: 'error[E0046]: not all trait items implemented, missing: `fmt`',
            meaning: 'A promise you don’t keep is a compile error, not a runtime surprise.',
        },
        pattern: /^\s*impl\b.+\bfor\b|#\[derive\(/,
        found: 'trait implementations and derives',
    },
    {
        id: 'macros',
        title: 'Attributes and macros instead of magic',
        idea: 'Laravel PHP’s magic happens while the app runs (facades, __get, reflection). Rust’s `#[attributes]` and `macros!()` generate code while compiling, so the generated code is type-checked too.',
        php: "#[Route('/users')]          // read at runtime\nUser::where('name', $n);    // __callStatic magic",
        rust: '#[job(tries = 3)]           // expands at compile time\nprintln!("{name}");         // checked at compile time',
        mistake: {
            code: 'println!("{} and {}", a);',
            error: 'error: 2 positional arguments in format string, but there is 1 argument',
            meaning: 'Even a format string is checked before the program runs.',
        },
        pattern: /#\[[a-z]|\b\w+!\s*[({[]/,
        found: 'attributes and macro calls',
    },
    {
        id: 'async',
        title: 'async and .await',
        idea: 'A PHP worker waits while a query runs. An `async fn` pauses at each `.await` and lets the same thread serve other requests meanwhile. That’s how one process handles many users.',
        php: '$users = User::all();  // this worker waits',
        rust: 'let users = User::all().await?;  // this task pauses; the thread keeps working',
        mistake: {
            code: 'async fn load() -> Vec<User> { ... }\n\nlet count = load().len();',
            error: 'error[E0599]: no method named `len` found for opaque type `impl Future<Output = Vec<User>>`\nhelp: consider `await`ing on the `Future` and calling the method on its `Output`: `.await`',
            meaning: 'Calling an async function only creates the work. `.await` runs it.',
        },
        pattern: /\.await\b|async fn/,
        found: 'async functions and awaits',
    },
];
