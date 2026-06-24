export function EndScreen() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-green-400/10 border border-green-400/20 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="#4ade80">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-green-400/10 border border-green-400/20 rounded-full px-3 py-1 mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
          <span className="text-xs text-green-400 font-medium">Interview Complete</span>
        </div>
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Thank you for your time</h1>
        <p className="text-sm text-zinc-500 mt-3 leading-relaxed">
          Your interview has been recorded and will be reviewed shortly.<br />You&apos;ll hear back from the team soon.
        </p>
      </div>
    </div>
  );
}
