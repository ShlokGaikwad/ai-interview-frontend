'use client';

import { useState } from 'react';

export function InterviewsSection() {
  const [jobRole, setJobRole] = useState('solutions-architect');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<string | null>(null);
  const [observerLink, setObserverLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedObserver, setCopiedObserver] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setCreatedLink(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ jobRole, candidateEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create interview');
      setCreatedLink(`${window.location.origin}/interview/${data._id}`);
      setObserverLink(`${window.location.origin}/interview/${data._id}/observe`);
      setCandidateEmail('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!createdLink) return;
    navigator.clipboard.writeText(createdLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleCopyObserver() {
    if (!observerLink) return;
    navigator.clipboard.writeText(observerLink);
    setCopiedObserver(true);
    setTimeout(() => setCopiedObserver(false), 2000);
  }

  return (
    <div className="max-w-md w-full overflow-y-auto py-10 px-1">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Create Interview</h1>
        <p className="text-sm text-zinc-500 mt-1">Generate a link and send it to your candidate</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl shadow-black/40">
        <form onSubmit={handleCreate} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Job Role</label>
            <select
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-zinc-500 transition-colors appearance-none cursor-pointer"
            >
              <option value="solutions-architect">Solutions Architect</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Candidate Email</label>
            <input
              type="email"
              placeholder="candidate@example.com"
              value={candidateEmail}
              onChange={(e) => setCandidateEmail(e.target.value)}
              required
              className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-zinc-500 placeholder:text-zinc-600 transition-colors"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" /></svg>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-400 hover:bg-green-300 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 font-semibold text-sm rounded-lg py-2.5 transition-colors"
          >
            {loading ? 'Creating…' : 'Create Interview'}
          </button>
        </form>

        {createdLink && (
          <div className="mt-5 space-y-3">
            <div className="bg-green-400/5 border border-green-400/20 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#4ade80"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
                <span className="text-xs font-medium text-green-400">Candidate link — send to the person being interviewed</span>
              </div>
              <div className="bg-zinc-900 rounded-lg p-3 flex items-center gap-3">
                <p className="text-xs text-zinc-400 font-mono break-all flex-1">{createdLink}</p>
                <button
                  onClick={handleCopy}
                  className="shrink-0 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
                >
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="bg-zinc-800/40 border border-zinc-700/50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#a1a1aa"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" /></svg>
                <span className="text-xs font-medium text-zinc-400">Observer link — share with your team to watch live</span>
              </div>
              <div className="bg-zinc-900 rounded-lg p-3 flex items-center gap-3">
                <p className="text-xs text-zinc-500 font-mono break-all flex-1">{observerLink}</p>
                <button
                  onClick={handleCopyObserver}
                  className="shrink-0 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
                >
                  {copiedObserver ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
