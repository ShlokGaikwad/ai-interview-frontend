'use client';

import { useEffect, useRef, useState } from 'react';

type FaceStatus = 'loading' | 'none' | 'centered' | 'off-center';

interface Props {
  onContinue: () => void;
}

export function DeviceCheck({ onContinue }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number>(0);
  const faceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [camOk, setCamOk] = useState<boolean | null>(null);
  const [micOk, setMicOk] = useState<boolean | null>(null);
  const [faceStatus, setFaceStatus] = useState<FaceStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let audioCtx: AudioContext | null = null;

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => null);
          setCamOk(true);
        }

        audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        setMicOk(true);

        function tick() {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          setMicLevel(Math.min(100, avg * 2.5));
          animFrameRef.current = requestAnimationFrame(tick);
        }
        tick();

        try {
          const faceapi = await import('face-api.js');
          await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
          const video = videoRef.current!;
          setFaceStatus('none');

          faceTimerRef.current = setInterval(async () => {
            if (!video.videoWidth) return;
            try {
              const result = await faceapi.detectSingleFace(
                video,
                new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }),
              );
              if (!result) { setFaceStatus('none'); return; }

              const { box } = result;
              const vw = video.videoWidth;
              const vh = video.videoHeight;
              const ovalRx = vw * 0.275;
              const ovalRy = vh * 0.35;
              const faceCx = box.x + box.width / 2;
              const faceCy = box.y + box.height / 2;
              const dx = (faceCx - vw / 2) / ovalRx;
              const dy = (faceCy - vh / 2) / ovalRy;
              setFaceStatus(dx * dx + dy * dy <= 1 ? 'centered' : 'off-center');
            } catch {
              // keep last status on detection error
            }
          }, 600);
        } catch {
          setFaceStatus('centered');
        }
      } catch {
        setError('Could not access camera or microphone. Please allow permissions and try again.');
        setCamOk(false);
        setMicOk(false);
      }
    }

    start();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      if (faceTimerRef.current) clearInterval(faceTimerRef.current);
      audioCtx?.close();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const bars = 20;
  const ovalColor =
    faceStatus === 'centered' ? '#4ade80'
    : faceStatus === 'off-center' ? '#facc15'
    : faceStatus === 'none' ? '#ef4444'
    : '#52525b';

  const faceHint =
    faceStatus === 'centered' ? 'Great — face centered'
    : faceStatus === 'off-center' ? 'Move closer to the center'
    : faceStatus === 'none' ? 'No face detected — look at the camera'
    : 'Loading face detection…';

  const canProceed = camOk === true && micOk === true && faceStatus === 'centered';

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Check your devices</h1>
          <p className="text-sm text-zinc-500 mt-2">Make sure your camera and microphone are working before joining.</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden mb-4">
          <div className="relative bg-zinc-950 aspect-video">
            <video ref={videoRef} muted playsInline className="w-full h-full object-cover scale-x-[-1]" />

            {camOk === true && (
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <mask id="oval-mask">
                    <rect width="100" height="100" fill="white" />
                    <ellipse cx="50" cy="50" rx="27.5" ry="35" fill="black" />
                  </mask>
                </defs>
                <rect width="100" height="100" fill="rgba(0,0,0,0.55)" mask="url(#oval-mask)" />
                <ellipse cx="50" cy="50" rx="27.5" ry="35" fill="none" stroke={ovalColor} strokeWidth="0.6" style={{ transition: 'stroke 0.4s ease' }} />
              </svg>
            )}

            {camOk === true && (
              <div className="absolute bottom-3 left-0 right-0 flex justify-center">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm border transition-all ${
                  faceStatus === 'centered' ? 'bg-green-400/20 border-green-400/30 text-green-400'
                  : faceStatus === 'off-center' ? 'bg-yellow-400/20 border-yellow-400/30 text-yellow-400'
                  : 'bg-zinc-800/80 border-zinc-700 text-zinc-400'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: ovalColor }} />
                  {faceHint}
                </div>
              </div>
            )}

            {camOk === false && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="#3f3f46" className="mx-auto">
                    <path d="M18 10.48V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4.48l4 3.98v-11l-4 3.98z"/>
                  </svg>
                  <p className="text-xs text-zinc-600">Camera unavailable</p>
                </div>
              </div>
            )}

            <div className="absolute top-3 left-3">
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                camOk === true ? 'bg-green-400/20 text-green-400 border border-green-400/30'
                : camOk === false ? 'bg-red-400/20 text-red-400 border border-red-400/30'
                : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${camOk === true ? 'bg-green-400' : camOk === false ? 'bg-red-400' : 'bg-zinc-500'}`} />
                {camOk === true ? 'Camera on' : camOk === false ? 'Camera error' : 'Checking…'}
              </div>
            </div>
          </div>

          <div className="px-5 py-4 border-t border-zinc-800">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${micOk === true ? 'bg-green-400/10' : 'bg-zinc-800'}`}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill={micOk === true ? '#4ade80' : '#52525b'}>
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1 1.93V18H9v2h6v-2h-2v-2.07C15.95 15.55 18 13.41 18 11h-2c0 2.21-1.79 4-4 4s-4-1.79-4-4H6c0 2.41 2.05 4.55 5 4.93z"/>
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-xs text-zinc-400 mb-2">
                  {micOk === true ? 'Microphone detected — speak to test' : micOk === false ? 'Microphone unavailable' : 'Checking microphone…'}
                </p>
                <div className="flex items-end gap-0.5 h-6">
                  {Array.from({ length: bars }).map((_, i) => {
                    const threshold = (i / bars) * 100;
                    const active = micLevel > threshold;
                    return (
                      <div
                        key={i}
                        className="flex-1 rounded-sm transition-all duration-75"
                        style={{
                          height: `${30 + (i / bars) * 70}%`,
                          background: active
                            ? i < bars * 0.6 ? '#4ade80' : i < bars * 0.85 ? '#facc15' : '#f87171'
                            : '#27272a',
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3 mb-4">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="shrink-0 mt-0.5">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
            {error}
          </div>
        )}

        <button
          onClick={onContinue}
          disabled={!canProceed}
          className="w-full bg-green-400 hover:bg-green-300 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-950 font-semibold text-sm rounded-xl py-3.5 transition-all"
        >
          {!camOk || !micOk ? 'Waiting for devices…'
            : faceStatus === 'loading' ? 'Loading face detection…'
            : faceStatus === 'centered' ? 'Devices look good — Continue'
            : faceStatus === 'off-center' ? 'Center your face to continue'
            : 'Look at the camera to continue'}
        </button>
      </div>
    </div>
  );
}
