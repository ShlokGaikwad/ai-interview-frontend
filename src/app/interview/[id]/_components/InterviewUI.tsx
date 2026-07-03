'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocalParticipant, useRemoteParticipants, useConnectionState, useRoomContext } from '@livekit/components-react';
import { ConnectionState } from 'livekit-client';
import { AiTile } from './AiTile';
import { CandidateTile } from './CandidateTile';
import { DeviceControls } from './DeviceControls';

interface Props {
  interviewId: string;
  onEnd: () => void;
}

function MicOnIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1 1.93V18H9v2h6v-2h-2v-2.07C15.95 15.55 18 13.41 18 11h-2c0 2.21-1.79 4-4 4s-4-1.79-4-4H6c0 2.41 2.05 4.55 5 4.93z"/>
    </svg>
  );
}

function MicOffIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-2.21-1.79-4-4-4S7 2.79 7 5v.18l2 2V5c0-1.1.9-2 2-2s2 .9 2 2v1.18l2 1.99zM4.27 3L3 4.27l6.01 6.01V12c0 2.21 1.79 4 4 4 .04 0 .08-.01.12-.01l1.54 1.54c-.52.2-1.08.32-1.66.32-2.76 0-5.3-2.1-5.3-5.32H6c0 3.41 2.72 6.23 6 6.72V22h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/>
    </svg>
  );
}

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function InterviewUI({ interviewId, onEnd }: Props) {
  const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const connectionState = useConnectionState();
  const room = useRoomContext();
  const hasConnected = useRef(false);
  const aiWasPresent = useRef(false);
  const [confirmEnd, setConfirmEnd] = useState(false);

  // Display-only call timer — starts when the candidate joins. Not persisted anywhere.
  const [elapsed, setElapsed] = useState(0);
  const startTimeRef = useRef<number | null>(null);

  const ai = remoteParticipants.find((p) => p.identity === 'ai-interviewer');
  const aiSpeaking = ai?.isSpeaking ?? false;

  useEffect(() => {
    if (connectionState !== ConnectionState.Connected) return;
    if (startTimeRef.current === null) startTimeRef.current = Date.now();
    const id = setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }
    }, 1000);
    return () => clearInterval(id);
  }, [connectionState]);

  async function handleEndCall() {
    if (!confirmEnd) { setConfirmEnd(true); return; }
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/join/${interviewId}/end`, { method: 'POST' });
    room.disconnect();
  }

  // End screen when candidate's own connection drops
  useEffect(() => {
    if (connectionState === ConnectionState.Connected) hasConnected.current = true;
    if (connectionState === ConnectionState.Disconnected && hasConnected.current) onEnd();
  }, [connectionState, onEnd]);

  // End screen when AI disconnects (interview ended by agent)
  useEffect(() => {
    if (ai) {
      aiWasPresent.current = true;
    } else if (aiWasPresent.current && connectionState === ConnectionState.Connected) {
      onEnd();
    }
  }, [ai, connectionState, onEnd]);

  return (
    <div className="iv-layout">
      <div className="iv-tiles">
        <AiTile speaking={aiSpeaking} />
        <CandidateTile />
      </div>

      {connectionState === ConnectionState.Connected && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800/60 border border-zinc-700 text-zinc-300 text-sm font-mono tabular-nums">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          {formatDuration(elapsed)}
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
            isMicrophoneEnabled
              ? 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200'
              : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400'
          }`}
        >
          {isMicrophoneEnabled ? <MicOnIcon /> : <MicOffIcon />}
          {isMicrophoneEnabled ? 'Mute' : 'Unmute'}
        </button>

        <DeviceControls />

        <button
          onClick={handleEndCall}
          onBlur={() => setConfirmEnd(false)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
            confirmEnd
              ? 'bg-red-500 hover:bg-red-400 text-white'
              : 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200'
          }`}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01L6.62 10.79z"/>
          </svg>
          {confirmEnd ? 'Tap again to end' : 'End Call'}
        </button>
      </div>

      {connectionState === ConnectionState.Connecting && (
        <p className="text-xs text-zinc-600">Connecting…</p>
      )}
    </div>
  );
}
