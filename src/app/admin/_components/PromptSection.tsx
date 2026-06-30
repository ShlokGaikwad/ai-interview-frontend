'use client';

import { useState, useEffect } from 'react';

export function PromptSection() {
  const [value, setValue] = useState('');
  const [originalValue, setOriginalValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasChanges = value !== originalValue;

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings/prompt`, { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        const v = data.voiceInstructions ?? '';
        setValue(v);
        setOriginalValue(v);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load prompt');
        setLoading(false);
      });
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings/prompt`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ voiceInstructions: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to save');
      setOriginalValue(value);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full max-w-3xl flex flex-col py-10 px-1 min-h-0">
      <div className="mb-6 shrink-0">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Agent Prompt</h1>
        <p className="text-sm text-zinc-500 mt-1">Edit the instructions that guide the AI agent during every discussion</p>
      </div>

      <div className="flex-1 min-h-0 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl shadow-black/40 flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-zinc-600 text-sm">Loading…</p>
          </div>
        ) : (
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 min-h-0 w-full bg-transparent text-zinc-200 text-sm font-mono px-6 pt-5 outline-none resize-none leading-relaxed overflow-y-auto"
            placeholder="Enter agent instructions…"
          />
        )}

        <div className="shrink-0 px-6 py-4 border-t border-zinc-800 flex flex-col gap-3">
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" /></svg>
              {error}
            </div>
          )}
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-600">Changes take effect on the next interview — in-progress sessions are not affected</p>
            <button
              onClick={handleSave}
              disabled={saving || loading || !hasChanges}
              className="shrink-0 bg-green-400 hover:bg-green-300 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-semibold text-sm rounded-lg px-5 py-2.5 transition-colors"
            >
              {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save Prompt'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
