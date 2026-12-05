import { useId } from 'react';

import { LEARN_L_GRADIENT, LEARN_L_PATH, LEARN_L_VIEWBOX } from './learn-l-path';

/** The "l" alone: Space Magic's middle band in the magic gradient. Size it with height. */
export function LearnMark({ className }: { className?: string }) {
    const id = `learn-l-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

    return (
        <svg viewBox={LEARN_L_VIEWBOX} className={className} aria-hidden="true">
            <defs>
                <linearGradient
                    id={id}
                    gradientUnits="userSpaceOnUse"
                    x1="0"
                    y1={LEARN_L_GRADIENT.y1}
                    x2="0"
                    y2={LEARN_L_GRADIENT.y2}
                >
                    <stop offset="0" stopColor="#24cdff" />
                    <stop offset="0.5" stopColor="#245fff" />
                    <stop offset="1" stopColor="#5624ff" />
                </linearGradient>
            </defs>
            <path fill={`url(#${id})`} d={LEARN_L_PATH} />
        </svg>
    );
}

/**
 * "learn", with the mark as its l. Size it with font-size. The mark is one em tall; "earn" sits 0.1 em up
 * and in from where it would naturally go, so the e tucks into the l's foot.
 */
export default function LearnLogo({ className = '' }: { className?: string }) {
    return (
        <span role="img" aria-label="learn" className={`font-semibold leading-none whitespace-nowrap ${className}`}>
            <LearnMark className="mr-[0.03em] inline-block h-[1em] w-auto align-[-0.08em]" />
            <span aria-hidden="true">earn</span>
        </span>
    );
}
