import { useEffect, useRef, useState } from 'react';

export default function AmbientBackground() {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [loadVideo, setLoadVideo] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    // Defer ambient video fetch until after first paint so the Hero LCP image gets priority
    let timer = 0;
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setLoadVideo(true), { timeout: 350 });
      return () => window.cancelIdleCallback(id);
    }
    timer = window.setTimeout(() => setLoadVideo(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loadVideo) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const syncPlayback = () => {
      if (document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => document.removeEventListener('visibilitychange', syncPlayback);
  }, [loadVideo]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-wash"
    >
      <video
        ref={videoRef}
        src={loadVideo ? '/assets/aistudio/motionsites-background-9c9750ac_751b87b1.mp4' : undefined}
        autoPlay={loadVideo}
        loop
        muted
        playsInline
        preload="none"
        onPlaying={() => setReady(true)}
        className={`h-full w-full object-cover object-center transition-opacity duration-700 [transform:translate3d(0,0,0)] ${ready ? 'opacity-75' : 'opacity-0'}`}
      />

      {/* Lightweight direct burgundy & blush rose color grade (avoids mobile GPU mix-blend readback) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 48% at 50% 18%, rgba(136, 19, 55, 0.34), transparent 72%), radial-gradient(52% 42% at 84% 78%, rgba(190, 18, 60, 0.22), transparent 70%), linear-gradient(155deg, rgba(76, 5, 25, 0.42) 0%, rgba(20, 10, 14, 0.36) 52%, rgba(10, 5, 7, 0.68) 100%)'
        }}
      />
    </div>
  );
}
