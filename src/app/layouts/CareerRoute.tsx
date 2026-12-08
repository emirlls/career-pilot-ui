import { useTranslation } from 'react-i18next';

/** Waypoints of a job search, positioned on a 400×300 chart. The order is the real order of the journey. */
const WAYPOINTS = [
  { key: 'resume', x: 36, y: 248 },
  { key: 'match', x: 132, y: 186 },
  { key: 'apply', x: 204, y: 214 },
  { key: 'interview', x: 286, y: 118 },
  { key: 'offer', x: 362, y: 52 },
] as const;

const ROUTE = 'M36 248 C 80 230, 100 196, 132 186 S 180 222, 204 214 S 250 140, 286 118 S 340 64, 362 52';

/**
 * The auth hero: a flight route over a navigation chart. It is drawn once on load (the page's single motion) and
 * the destination is the only element in the runway accent.
 */
export function CareerRoute() {
  const { t } = useTranslation();
  return (
    <figure className="relative w-full max-w-md">
      <svg
        viewBox="0 0 400 300"
        className="h-[clamp(9rem,32vh,18rem)] w-auto max-w-full overflow-visible"
        role="img"
        aria-label={t('auth.routeLabel')}
      >
        <path d={ROUTE} fill="none" stroke="var(--border-strong)" strokeWidth="2" strokeLinecap="round" />
        <path
          d={ROUTE}
          fill="none"
          stroke="var(--route)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="520"
          className="animate-draw-route"
          style={{ ['--route-length' as string]: 520 }}
        />
        {WAYPOINTS.map((point, index) => {
          const last = index === WAYPOINTS.length - 1;
          return (
            <g key={point.key}>
              {last && <circle cx={point.x} cy={point.y} r="15" fill="var(--accent-soft)" />}
              <circle
                cx={point.x}
                cy={point.y}
                r={last ? 8 : 6}
                fill={last ? 'var(--accent)' : 'var(--surface)'}
                stroke={last ? 'var(--accent)' : 'var(--route)'}
                strokeWidth="2.5"
              />
              <text
                x={point.x + (index % 2 === 0 ? 14 : -14)}
                y={point.y + (index % 2 === 0 ? 22 : -14)}
                textAnchor={index % 2 === 0 ? 'start' : 'end'}
                className="fill-foreground font-display text-[13px] font-medium"
              >
                {t(`auth.route.${point.key}`)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
