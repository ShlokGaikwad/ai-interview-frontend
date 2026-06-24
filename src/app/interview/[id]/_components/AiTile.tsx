'use client';

interface Props {
  speaking: boolean;
}

export function AiTile({ speaking }: Props) {
  return (
    <div className={`tile tile--ai${speaking ? ' tile--speaking' : ''}`}>
      <div className="ai-interior">
        <div className="ai-circle">
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
            <circle cx="22" cy="16" r="8" fill="#555" />
            <path d="M6 40c0-8.837 7.163-16 16-16s16 7.163 16 16" stroke="#555" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
        <div className={`ai-bars${speaking ? ' ai-bars--on' : ''}`}>
          <span className="bar" /><span className="bar" /><span className="bar" />
          <span className="bar" /><span className="bar" />
        </div>
      </div>
      <div className="tile-label">AI Interviewer</div>
    </div>
  );
}
