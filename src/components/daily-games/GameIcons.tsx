export type DailyGameId = 'robots' | 'cipher' | 'wordfinder' | 'anagram' | 'crossword';

interface GameIconProps {
  id: DailyGameId;
  className?: string;
}

export function GameIcon({ id, className = '' }: GameIconProps) {
  return (
    <div
      className={`grid h-12 w-12 shrink-0 place-items-center rounded-[12px] border border-line bg-surface-2 ${className}`}
      aria-hidden="true"
    >
      {id === 'robots' && (
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
          <rect
            x="4"
            y="4"
            width="24"
            height="24"
            rx="5"
            fill="#FFFFFF"
            stroke="#E8E8E4"
            strokeWidth="1.25"
          />
          <path d="M5 14V5H14" stroke="#101413" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19" cy="19" r="5" fill="#2F7D44" stroke="#101413" strokeWidth="1.75" />
          <circle cx="19" cy="19" r="1.5" fill="#FFFFFF" />
        </svg>
      )}

      {id === 'cipher' && (
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
          <rect x="4" y="5" width="13" height="13" rx="3.5" fill="#FFFFFF" stroke="#101413" strokeWidth="1.6" />
          <text
            x="10.5"
            y="14.5"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#101413"
            fontFamily="Inter, sans-serif"
          >
            A
          </text>
          <rect x="15" y="14" width="13" height="13" rx="3.5" fill="#EDF6EF" stroke="#2F7D44" strokeWidth="1.6" />
          <text
            x="21.5"
            y="23.5"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#2F7D44"
            fontFamily="Inter, sans-serif"
          >
            Z
          </text>
          <path
            d="M6 23H11.5M11.5 23L9.5 21M11.5 23L9.5 25"
            stroke="#2F7D44"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {id === 'wordfinder' && (
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
          <rect x="12.5" y="3.5" width="7" height="25" rx="3.5" fill="#EDF6EF" stroke="#2F7D44" strokeWidth="1.25" />
          {[
            ['W', 7, 10.5, false],
            ['O', 16, 10.5, true],
            ['R', 25, 10.5, false],
            ['D', 7, 18.5, false],
            ['F', 16, 18.5, true],
            ['I', 25, 18.5, false],
            ['N', 7, 26.5, false],
            ['D', 16, 26.5, true],
            ['S', 25, 26.5, false],
          ].map(([ch, x, y, act], i) => (
            <text
              key={i}
              x={x as number}
              y={y as number}
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="700"
              fill={act ? '#2F7D44' : '#101413'}
              fontFamily="Inter, sans-serif"
            >
              {ch}
            </text>
          ))}
        </svg>
      )}

      {id === 'anagram' && (
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
          <rect x="4" y="7" width="11.5" height="11.5" rx="3" fill="#FFFFFF" stroke="#101413" strokeWidth="1.6" />
          <text x="9.75" y="15.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#101413" fontFamily="Inter, sans-serif">
            A
          </text>
          <rect x="16.5" y="4.5" width="11.5" height="11.5" rx="3" fill="#EDF6EF" stroke="#2F7D44" strokeWidth="1.6" />
          <text x="22.25" y="13" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#2F7D44" fontFamily="Inter, sans-serif">
            G
          </text>
          <rect x="10.5" y="16.5" width="11.5" height="11.5" rx="3" fill="#FFFFFF" stroke="#101413" strokeWidth="1.6" />
          <text x="16.25" y="25" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#101413" fontFamily="Inter, sans-serif">
            N
          </text>
        </svg>
      )}

      {id === 'crossword' && (
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none">
          {[
            [1, 0, 0],
            [0, 2, 0],
            [0, 0, 1],
          ].map((row, r) =>
            row.map((cell, c) => (
              <rect
                key={`${r}-${c}`}
                x={4.5 + c * 8}
                y={4.5 + r * 8}
                width="7"
                height="7"
                rx="1.5"
                fill={cell === 1 ? '#101413' : cell === 2 ? '#EDF6EF' : '#FFFFFF'}
                stroke={cell === 2 ? '#2F7D44' : '#101413'}
                strokeWidth={cell === 2 ? 1.6 : 1.2}
              />
            )),
          )}
        </svg>
      )}
    </div>
  );
}
