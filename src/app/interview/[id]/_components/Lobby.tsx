'use client';

import { useState } from 'react';

interface Props {
  onJoin: () => void;
}

const CONDITIONS = [
  { icon: '🔇', text: 'I am in a quiet place with minimal background noise' },
  { icon: '🎙️', text: 'I understand the AI listens for natural pauses before responding' },
  { icon: '⏸️', text: 'I can say "give me a moment" anytime I need to think' },
  { icon: '🎧', text: 'My microphone and speakers are working correctly' },
];

export function Lobby({ onJoin }: Props) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-green-400/10 border border-green-400/20 flex items-center justify-center">
              <svg width="36" height="36" viewBox="0 0 44 44" fill="none">
                <circle cx="22" cy="16" r="8" fill="#4ade80" />
                <path d="M6 40c0-8.837 7.163-16 16-16s16 7.163 16 16" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="#000">
                <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/>
                <path d="M19 10v1a7 7 0 0 1-14 0v-1"/>
              </svg>
            </span>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Ready for your interview?</h1>
          <p className="text-sm text-zinc-500 mt-2">Please read and confirm the following before joining.</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mb-4 space-y-3">
          {CONDITIONS.map(({ icon, text }) => (
            <div key={text} className="flex items-start gap-3">
              <span className="text-base leading-none mt-0.5">{icon}</span>
              <span className="text-sm text-zinc-400">{text}</span>
            </div>
          ))}
        </div>

        <label className="flex items-center gap-3 cursor-pointer mb-6 group">
          <div
            onClick={() => setAgreed(!agreed)}
            className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-all shrink-0 ${
              agreed ? 'bg-green-400 border-green-400' : 'border-zinc-600 group-hover:border-zinc-400'
            }`}
          >
            {agreed && (
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <span className="text-sm text-zinc-400 select-none">
            I have read and understood all the conditions above
          </span>
        </label>

        <button
          onClick={onJoin}
          disabled={!agreed}
          className="w-full bg-green-400 hover:bg-green-300 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-950 font-semibold text-sm rounded-xl py-3.5 transition-all shadow-lg shadow-green-400/10"
        >
          Join Interview
        </button>

        <p className="text-center text-xs text-zinc-700 mt-4">Make sure your browser has microphone permission</p>
      </div>
    </div>
  );
}
