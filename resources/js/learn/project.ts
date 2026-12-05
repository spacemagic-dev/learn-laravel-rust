export interface ProjectFile {
    path: string;
    isDir: boolean;
    bytes: number;
    source: string | null;
    hiddenBecause: string | null;
}

export interface TreeNode {
    name: string;
    path: string;
    isDir: boolean;
    children: TreeNode[];
}

/** A line in one file that points at another: a `mod` declaration or a mention. */
export interface LineRef {
    path: string;
    line: number;
    text: string;
}

export type ModuleChain =
    | { kind: 'not-rust' }
    | { kind: 'root'; role: 'binary' | 'library' }
    | { kind: 'test' }
    | { kind: 'migration' }
    | { kind: 'declared'; steps: LineRef[] }
    | { kind: 'missing'; steps: LineRef[]; expectedIn: string[] };

export function buildTree(files: ProjectFile[]): TreeNode {
    const root: TreeNode = { name: '', path: '', isDir: true, children: [] };
    const byPath = new Map<string, TreeNode>([['', root]]);

    const sorted = [...files].sort((a, b) => a.path.split('/').length - b.path.split('/').length);
    for (const file of sorted) {
        const slash = file.path.lastIndexOf('/');
        const parentPath = slash === -1 ? '' : file.path.slice(0, slash);
        const node: TreeNode = { name: file.path.slice(slash + 1), path: file.path, isDir: file.isDir, children: [] };
        byPath.set(file.path, node);
        byPath.get(parentPath)?.children.push(node);
    }

    const sortChildren = (node: TreeNode) => {
        node.children.sort((a, b) =>
            a.isDir === b.isDir ? a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) : a.isDir ? -1 : 1,
        );
        node.children.forEach(sortChildren);
    };
    sortChildren(root);

    return root;
}

export function lineCount(file: ProjectFile): number {
    if (!file.source) return 0;
    return file.source.replace(/\n$/, '').split('\n').length;
}

function dirname(path: string): string {
    const slash = path.lastIndexOf('/');
    return slash === -1 ? '' : path.slice(0, slash);
}

function resolve(fromDir: string, relative: string): string {
    const parts = fromDir ? fromDir.split('/') : [];
    for (const part of relative.split('/')) {
        if (part === '..') parts.pop();
        else if (part !== '.') parts.push(part);
    }
    return parts.join('/');
}

function findLine(file: ProjectFile | undefined, pattern: RegExp): LineRef | null {
    if (!file?.source) return null;
    const lines = file.source.split('\n');
    const index = lines.findIndex((line) => pattern.test(line));
    return index === -1 ? null : { path: file.path, line: index + 1, text: lines[index].trim() };
}

/** The line that includes `path` in its parent module, and which files Rust would look in. */
function declarationOf(path: string, files: Map<string, ProjectFile>): { found: LineRef | null; expectedIn: string[] } {
    // A `#[path = "…"]` attribute anywhere in src/ can pull in a file from elsewhere, like the seeders.
    for (const file of files.values()) {
        if (!file.path.startsWith('src/') || !file.source) continue;
        const lines = file.source.split('\n');
        for (const [index, line] of lines.entries()) {
            const match = /#\[path\s*=\s*"([^"]+)"\]/.exec(line);
            if (match && resolve(dirname(file.path), match[1]) === path) {
                const next = lines[index + 1]?.trim() ?? '';
                return { found: { path: file.path, line: index + 1, text: `${line.trim()} ${next}` }, expectedIn: [] };
            }
        }
    }

    const isModFile = path.endsWith('/mod.rs');
    const name = isModFile ? dirname(path).split('/').pop()! : path.split('/').pop()!.replace(/\.rs$/, '');
    const parentDir = isModFile ? dirname(dirname(path)) : dirname(path);
    const expectedIn = parentDir === 'src' ? ['src/lib.rs', 'src/main.rs'] : [`${parentDir}/mod.rs`, `${parentDir}.rs`];
    const pattern = new RegExp(`^\\s*(pub(\\([^)]*\\))?\\s+)?mod\\s+${name}\\s*;`);

    for (const candidate of expectedIn) {
        const found = findLine(files.get(candidate), pattern);
        if (found) return { found, expectedIn };
    }
    return { found: null, expectedIn: expectedIn.filter((candidate) => files.has(candidate)) };
}

export function moduleChain(path: string, files: Map<string, ProjectFile>): ModuleChain {
    if (!path.endsWith('.rs')) return { kind: 'not-rust' };
    if (path === 'src/main.rs') return { kind: 'root', role: 'binary' };
    if (path === 'src/lib.rs') return { kind: 'root', role: 'library' };
    if (path.startsWith('tests/')) return { kind: 'test' };
    if (path.startsWith('database/migrations/')) return { kind: 'migration' };
    if (path === 'build.rs') return { kind: 'not-rust' };

    const steps: LineRef[] = [];
    let current = path;
    while (current !== 'src/lib.rs' && current !== 'src/main.rs' && steps.length < 12) {
        const { found, expectedIn } = declarationOf(current, files);
        if (!found) return { kind: 'missing', steps, expectedIn };
        steps.push(found);
        current = found.path;
    }
    return { kind: 'declared', steps };
}

/** Lines in other files that refer to this one: by path, by Rust module path, or by Inertia page name. */
export function mentionsOf(path: string, files: Map<string, ProjectFile>): LineRef[] {
    // Bare top-level names like `src` or `tests` appear everywhere, so only search for real paths.
    const needles: string[] = path.includes('/') || path.includes('.') ? [path] : [];

    if (path.startsWith('src/') && (path.endsWith('.rs') || files.get(path)?.isDir)) {
        const modulePath = path
            .replace(/^src\//, '')
            .replace(/\.rs$/, '')
            .replace(/\/mod$/, '')
            .replaceAll('/', '::');
        if (modulePath !== 'lib' && modulePath !== 'main') needles.push(`crate::${modulePath}`, `app::${modulePath}`);
    }

    const page = /^resources\/js\/pages\/(.+)\.tsx$/.exec(path)?.[1];
    if (page) needles.push(`render("${page}"`, `Some("${page}")`);

    const mentions: LineRef[] = [];
    for (const file of files.values()) {
        if (
            file.path === path ||
            !file.source ||
            file.path.startsWith('.agents/') ||
            file.path.startsWith('resources/js/learn/')
        )
            continue;
        const lines = file.source.split('\n');
        for (const [index, line] of lines.entries()) {
            const hit = needles.some((needle) => {
                const at = line.indexOf(needle);
                // Stop `crate::jobs` from matching `crate::jobsite`.
                return at !== -1 && !/[A-Za-z0-9_]/.test(line[at + needle.length] ?? '');
            });
            if (hit) mentions.push({ path: file.path, line: index + 1, text: line.trim() });
        }
    }
    return mentions.slice(0, 12);
}
