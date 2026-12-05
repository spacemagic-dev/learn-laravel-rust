import { type Layer, layers, noteFor } from './notes';
import { type ProjectFile, lineCount } from './project';

interface Zone {
    title: string;
    layer: Layer;
    members: string[];
    span: string;
}

const zones: Zone[] = [
    { title: 'src/', layer: 'backend', members: ['src'], span: 'sm:col-span-2 sm:row-span-2' },
    { title: 'resources/', layer: 'frontend', members: ['resources'], span: 'sm:col-span-2' },
    { title: 'database/', layer: 'database', members: ['database'], span: '' },
    { title: 'tests/', layer: 'tests', members: ['tests'], span: '' },
    {
        title: 'Project settings',
        layer: 'settings',
        members: ['Cargo.toml', '.env', '.env.example', 'package.json'],
        span: '',
    },
    {
        title: 'Build & tooling',
        layer: 'tooling',
        members: ['vite.config.ts', 'tsconfig.json', 'build.rs', 'rustfmt.toml', '.cargo', '.github', '.gitignore'],
        span: '',
    },
    { title: 'storage/ + public/', layer: 'runtime', members: ['storage', 'public'], span: '' },
    { title: 'AI agent guides', layer: 'agents', members: ['.agents', 'AGENTS.md', 'CLAUDE.md'], span: '' },
    {
        title: 'Generated: hands off',
        layer: 'generated',
        members: ['target', 'node_modules', 'Cargo.lock', 'package-lock.json'],
        span: 'sm:col-span-4',
    },
];

interface Props {
    files: ProjectFile[];
    onSelect: (path: string) => void;
}

export default function AppMap({ files, onSelect }: Props) {
    const inside = (member: string) =>
        files.filter((file) => !file.isDir && (file.path === member || file.path.startsWith(`${member}/`)));

    const linesByLayer = new Map<Layer, number>();
    for (const file of files) {
        if (file.isDir) continue;
        const layer = noteFor(file.path).layer;
        linesByLayer.set(layer, (linesByLayer.get(layer) ?? 0) + lineCount(file));
    }
    const totalLines = [...linesByLayer.values()].reduce((sum, lines) => sum + lines, 0);
    const shares = (Object.keys(layers) as Layer[])
        .map((layer) => ({ layer, lines: linesByLayer.get(layer) ?? 0 }))
        .filter((share) => share.lines > 0)
        .sort((a, b) => b.lines - a.lines);

    return (
        <section className="flex flex-col gap-6">
            <div className="grid auto-rows-[minmax(7.5rem,auto)] grid-cols-1 gap-3 sm:grid-cols-4">
                {zones.map((zone) => {
                    const style = layers[zone.layer];
                    const zoneFiles = zone.members.flatMap(inside);
                    const lines = zoneFiles.reduce((sum, file) => sum + lineCount(file), 0);
                    const children =
                        zone.members.length === 1
                            ? files.filter(
                                  (file) =>
                                      file.path.startsWith(`${zone.members[0]}/`) &&
                                      !file.path.slice(zone.members[0].length + 1).includes('/'),
                              )
                            : files.filter((file) => zone.members.includes(file.path));

                    return (
                        <div
                            key={zone.title}
                            className={`flex flex-col gap-3 rounded-xl border border-t-4 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs ${style.border} ${zone.span}`}
                        >
                            <button
                                type="button"
                                onClick={() => onSelect(zone.members[0])}
                                className="flex flex-col items-start gap-1 text-left"
                            >
                                <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                    {zone.title}
                                </span>
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">{style.blurb}</span>
                            </button>
                            <div className="flex flex-wrap gap-1.5">
                                {children.map((child) => (
                                    <button
                                        key={child.path}
                                        type="button"
                                        onClick={() => onSelect(child.path)}
                                        title={noteFor(child.path).title}
                                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] ring-1 transition hover:brightness-95 ${style.chip}`}
                                    >
                                        {child.path.split('/').pop()}
                                        {child.isDir ? '/' : ''}
                                    </button>
                                ))}
                            </div>
                            <span className="mt-auto text-[11px] text-zinc-400 dark:text-zinc-500">
                                {zone.layer === 'generated'
                                    ? 'thousands of files, never listed'
                                    : `${zoneFiles.length} files · ${lines.toLocaleString()} lines`}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400 uppercase">
                    Where the code lives ({totalLines.toLocaleString()} readable lines)
                </h3>
                <div className="flex h-4 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    {shares.map((share) => (
                        <div
                            key={share.layer}
                            className={`h-full ${layers[share.layer].bar}`}
                            style={{ width: `${(share.lines / totalLines) * 100}%` }}
                            title={`${layers[share.layer].label}: ${share.lines} lines`}
                        />
                    ))}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {shares.map((share) => (
                        <span
                            key={share.layer}
                            className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400"
                        >
                            <span className={`size-2 rounded-full ${layers[share.layer].dot}`} />
                            {layers[share.layer].label}
                            <span className="text-zinc-400 dark:text-zinc-500">
                                {Math.round((share.lines / totalLines) * 100)}%
                            </span>
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}
