'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useRemoteParticipants,
  useConnectionState,
} from '@livekit/components-react';
import { ConnectionState } from 'livekit-client';
import { AiTile } from '../_components/AiTile';
import { CandidateTile } from '../_components/CandidateTile';

function ObserverRoom() {
  const remoteParticipants = useRemoteParticipants();
  const connectionState = useConnectionState();

  const ai = remoteParticipants.find((p) => p.identity === 'ai-interviewer');
  const aiSpeaking = ai?.isSpeaking ?? false;
  const hasParticipants = remoteParticipants.length > 0;

  if (connectionState === ConnectionState.Connecting) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Connecting…</p>
      </div>
    );
  }

  if (!hasParticipants) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-3">
        <RoomAudioRenderer />
        <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
        <p className="text-zinc-400 text-sm">Waiting for the interview to start…</p>
        <p className="text-zinc-600 text-xs">This will update automatically when the candidate joins</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-6 p-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Live — Observer View</span>
      </div>

      <div className="flex gap-4 w-full max-w-2xl">
        <AiTile speaking={aiSpeaking} />
        <CandidateTile isObserver />
      </div>

      <RoomAudioRenderer />
    </div>
  );
}

function JoinScreen({ onJoin }: { onJoin: () => void }) {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="text-center space-y-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-800 border border-zinc-700 mb-2">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-semibold text-zinc-100">Observer View</h1>
          <p className="text-sm text-zinc-500">You will be able to watch and listen to the live interview</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-3 text-xs text-zinc-500 text-left space-y-1.5">
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#4ade80"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            <span>Listen to AI and candidate in real time</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#4ade80"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            <span>See candidate video</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#71717a"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
            <span className="text-zinc-600">Your mic and camera are off</span>
          </div>
        </div>

        <button
          onClick={onJoin}
          className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm rounded-xl py-3.5 transition-colors"
        >
          Watch Live
        </button>
      </div>
    </div>
  );
}

function ObserverPage() {
  const { id } = useParams<{ id: string }>();
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/join/${id}/observe`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setError(data.error); return; }
        setToken(data.token);
      })
      .catch(() => setError('Could not connect to the interview server.'));
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center space-y-2">
          <p className="text-red-400 text-sm">
            {error === 'link-expired' ? 'This interview link has expired.' : 'Something went wrong.'}
          </p>
          <p className="text-zinc-600 text-xs">Please check your link and try again</p>
        </div>
      </div>
    );
  }

  if (!token || !joined) {
    return <JoinScreen onJoin={() => setJoined(true)} />;
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      audio={false}
      video={false}
      connect={true}
    >
      <ObserverRoom />
    </LiveKitRoom>
  );
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Loading…</p>
      </div>
    }>
      <ObserverPage />
    </Suspense>
  );
}
