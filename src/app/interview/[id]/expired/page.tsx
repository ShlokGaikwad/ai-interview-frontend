export default function ExpiredPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="#52525b">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
            </svg>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-zinc-800 border border-zinc-700 rounded-full px-3 py-1 mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
          <span className="text-xs text-zinc-400 font-medium">Link Expired</span>
        </div>
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">This link has expired</h1>
        <p className="text-sm text-zinc-500 mt-3 leading-relaxed">
          Interview links are valid for 3 days.<br />Please contact your recruiter to get a new link.
        </p>
      </div>
    </div>
  );
}
