'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import { DeviceCheck } from './_components/DeviceCheck';
import { Lobby } from './_components/Lobby';
import { InterviewUI } from './_components/InterviewUI';
import { EndScreen } from './_components/EndScreen';

type Stage = 'device-check' | 'lobby' | 'interview' | 'ended';

function InterviewRoom() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string | null>(searchParams.get('token'));
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>('device-check');

  useEffect(() => {
    if (token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/join/${id}`, { method: 'POST' })
      .then((r) => r.json())
      .then((data) => {
        if (data.error === 'link-expired') router.replace(`/interview/${id}/expired`);
        else if (data.error === 'interview-completed') router.replace(`/interview/${id}/completed`);
        else if (data.error) setError(data.error);
        else setToken(data.token);
      })
      .catch(() => setError('Could not connect to the interview server.'));
  }, [id, token, router]);

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center space-y-2">
          <p className="text-red-400 text-sm">{error}</p>
          <p className="text-zinc-600 text-xs">Please check your link and try again</p>
        </div>
      </div>
    );
  }

  if (stage === 'device-check') return <DeviceCheck onContinue={() => setStage('lobby')} />;
  if (stage === 'lobby') return <Lobby onJoin={() => setStage('interview')} />;
  if (stage === 'ended') return <EndScreen />;

  if (!token) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-500 text-sm">Connecting…</p>
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      audio={true}
      video={true}
      connect={true}
      options={{
        audioCaptureDefaults: {
          echoCancellation: true,   // strip the AI's voice from the mic (helps without earphones)
          noiseSuppression: true,   // cut background noise
          autoGainControl: true,    // boost quiet speech so the mic is heard on the candidate's turn
        },
      }}
    >
      <RoomAudioRenderer />
      <InterviewUI interviewId={id} onEnd={() => setStage('ended')} />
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
      <InterviewRoom />
    </Suspense>
  );
}
