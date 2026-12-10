export type SlimeMood = 'idle' | 'happy' | 'thinking' | 'worried';

interface SlimeMascotProps {
  mood?: SlimeMood;
  message?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SlimeMascot({
  mood = 'idle',
  message,
  size = 'md',
  className = '',
}: SlimeMascotProps) {
  const sizeClass =
    size === 'sm' ? 'h-14 w-14' : size === 'lg' ? 'h-24 w-24' : 'h-18 w-18';

  const bodyAnim = mood === 'happy' ? 'animate-slime-bounce' : 'animate-slime-float';

  return (
    <div className={`flex items-center gap-3.5 ${className}`}>
      <div className={`relative shrink-0 ${sizeClass} ${bodyAnim}`} aria-hidden="true">
        <svg viewBox="0 0 80 80" className="h-full w-full drop-shadow-md">
          <defs>
            <radialGradient id="slimeBodyGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#f3e8ff" />
              <stop offset="50%" stopColor="#d8b4fe" />
              <stop offset="100%" stopColor="#a855f7" />
            </radialGradient>
            <linearGradient id="slimeBelly" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Sombra suave */}
          <ellipse cx="40" cy="71" rx="24" ry="4.5" fill="#4c1d95" opacity="0.18" />

          {/* Antenita / gotita tierna arriba */}
          <path
            d="M39 14 C36 6, 44 4, 43 13"
            fill="#d8b4fe"
            stroke="#a855f7"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Cuerpo del slime */}
          <path
            d="M12 49 C12 24, 24 14, 40 14 C56 14, 68 24, 68 49 C68 62, 57 68, 40 68 C23 68, 12 62, 12 49 Z"
            fill="url(#slimeBodyGrad)"
            stroke="#9333ea"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />

          {/* Brillo superior */}
          <ellipse
            cx="28"
            cy="26"
            rx="7"
            ry="3.5"
            transform="rotate(-22 28 26)"
            fill="url(#slimeBelly)"
          />
          <circle cx="21" cy="33" r="2" fill="#ffffff" opacity="0.55" />

          {/* Ojitos grandes y tiernos */}
          <g className="animate-slime-blink">
            {mood === 'happy' ? (
              <>
                <path
                  d="M24 43 Q29 36 34 43"
                  stroke="#2e1065"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M46 43 Q51 36 56 43"
                  stroke="#2e1065"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            ) : (
              <>
                <ellipse cx="29" cy="42" rx="5.5" ry="6.2" fill="#1e103d" />
                <ellipse cx="51" cy="42" rx="5.5" ry="6.2" fill="#1e103d" />
                <circle cx="27.2" cy="39.5" r="2.2" fill="#ffffff" />
                <circle cx="49.2" cy="39.5" r="2.2" fill="#ffffff" />
                <circle cx="31" cy="44.2" r="1" fill="#e9d5ff" />
                <circle cx="53" cy="44.2" r="1" fill="#e9d5ff" />
              </>
            )}
          </g>

          {/* Mejillas rosaditas */}
          <ellipse cx="20" cy="48" rx="4" ry="2.2" fill="#f472b6" opacity="0.55" />
          <ellipse cx="60" cy="48" rx="4" ry="2.2" fill="#f472b6" opacity="0.55" />

          {/* Boca segun estado */}
          {mood === 'worried' && (
            <>
              <path
                d="M34 53 Q37 49 40 53 Q43 57 46 53"
                stroke="#2e1065"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
              {/* Gotita de preocupacion */}
              <path
                d="M61 28 C64 33, 64 36, 61 36 C58 36, 58 33, 61 28 Z"
                fill="#38bdf8"
              />
            </>
          )}

          {mood === 'thinking' && (
            <circle cx="40" cy="52" r="2.4" fill="#2e1065" />
          )}

          {mood === 'idle' && (
            <path
              d="M35 50 Q40 55 45 50"
              stroke="#2e1065"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {mood === 'happy' && (
            <>
              <path
                d="M34 49 Q40 57 46 49 Z"
                fill="#fb7185"
                stroke="#2e1065"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Destellos felices */}
              <path d="M12 22 L14 17 L16 22 L21 24 L16 26 L14 31 L12 26 L7 24 Z" fill="#fbbf24" />
              <path d="M66 18 L67.5 14 L69 18 L73 19.5 L69 21 L67.5 25 L66 21 L62 19.5 Z" fill="#fbbf24" />
            </>
          )}
        </svg>
      </div>

      {message && (
        <div className="relative flex-1 rounded-2xl border border-purple-200 bg-purple-50/90 px-4 py-2.5 text-xs leading-relaxed text-purple-950 shadow-xs dark:border-purple-500/30 dark:bg-purple-950/50 dark:text-purple-100">
          <p>{message}</p>
        </div>
      )}
    </div>
  );
}