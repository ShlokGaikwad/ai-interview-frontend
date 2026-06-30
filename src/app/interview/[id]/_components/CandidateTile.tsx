'use client';

import { VideoTrack, useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';

interface Props {
  isObserver?: boolean;
}

export function CandidateTile({ isObserver = false }: Props) {
  const tracks = useTracks([Track.Source.Camera]);

  // Observer sees candidate as a remote participant; candidate sees themselves as local
  const candidateTrack = isObserver
    ? tracks.find((t) => !t.participant.isLocal && t.participant.identity !== 'ai-interviewer')
    : tracks.find((t) => t.participant.isLocal);

  return (
    <div className="tile tile--candidate">
      {candidateTrack ? (
        <VideoTrack trackRef={candidateTrack} className="video-fill" />
      ) : (
        <div className="cam-off">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="#3f3f46">
            <path d="M18 10.48V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4.48l4 3.98v-11l-4 3.98zm-2-.79V18H4V6h12v3.69z" />
          </svg>
          <span className="text-xs text-zinc-600 mt-1">
            {isObserver ? 'Candidate camera off' : 'Camera off'}
          </span>
        </div>
      )}
      <div className="tile-label">{isObserver ? 'Candidate' : 'You'}</div>
    </div>
  );
}
