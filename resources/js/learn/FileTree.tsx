import { layers, noteFor, readingOrder } from './notes';
import type { TreeNode } from './project';

interface Props {
    node: TreeNode;
    selected: string;
    expanded: Set<string>;
    editableOnly: boolean;
    onToggle: (path: string) => void;
    onSelect: (path: string) => void;
    depth?: number;
}

/** Whether a node, or anything inside it, is something you'll actually edit. */
function isEditable(node: TreeNode): boolean {
    return noteFor(node.path).touch >= 2 || node.children.some(isEditable);
}

export default function FileTree({ node, selected, expanded, editableOnly, onToggle, onSelect, depth = 0 }: Props) {
    const children = editableOnly ? node.children.filter(isEditable) : node.children;

    return (
        <ul className="flex flex-col">
            {children.map((child) => {
                const note = noteFor(child.path);
                const isOpen = expanded.has(child.path);
                const isSelected = child.path === selected;
                const step = readingOrder.findIndex((item) => item.path === child.path);

                return (
                    <li key={child.path}>
                        <button
                            type="button"
                            onClick={() => {
                                onSelect(child.path);
                                if (child.isDir) onToggle(child.path);
                            }}
                            style={{ paddingLeft: `${depth * 14 + 8}px` }}
                            className={`group flex w-full items-center gap-2 rounded-md py-1 pr-2 text-left transition ${
                                isSelected
                                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                                    : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                            }`}
                        >
                            <span className="w-3 text-[10px] text-zinc-400 dark:text-zinc-500">
                                {child.isDir && child.children.length > 0 ? (isOpen ? '▾' : '▸') : ''}
                            </span>
                            <span className={`size-2 shrink-0 rounded-full ${layers[note.layer].dot}`} />
                            <span
                                className={`truncate font-mono text-[13px] ${
                                    isSelected
                                        ? 'text-white dark:text-zinc-900'
                                        : note.touch === 0
                                          ? 'text-zinc-400 dark:text-zinc-500'
                                          : note.touch === 3
                                            ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                                            : 'text-zinc-700 dark:text-zinc-300'
                                }`}
                            >
                                {child.name}
                                {child.isDir ? '/' : ''}
                            </span>
                            {step !== -1 && (
                                <span
                                    title={`Reading order, step ${step + 1}`}
                                    className="ml-auto flex size-4 shrink-0 items-center justify-center rounded-full bg-magic text-[9px] font-bold text-white"
                                >
                                    {step + 1}
                                </span>
                            )}
                        </button>
                        {child.isDir && isOpen && child.children.length > 0 && (
                            <FileTree
                                node={child}
                                selected={selected}
                                expanded={expanded}
                                editableOnly={editableOnly}
                                onToggle={onToggle}
                                onSelect={onSelect}
                                depth={depth + 1}
                            />
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
