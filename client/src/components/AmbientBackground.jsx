import { useEffect, useRef } from 'react';

export default function AmbientBackground() {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      video.pause();
      return;
    }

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
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-wash"
    >
      <video
        ref={videoRef}
        src="/assets/aistudio/motionsites-background-9c9750ac_751b87b1.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="h-full w-full object-cover object-center opacity-75 [transform:translate3d(0,0,0)]"
      />

      {/* Simple website color layer: shifts cool video streaks into Zaybor burgundy & blush rose */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(150deg, rgba(136, 19, 55, 0.92) 0%, rgba(107, 15, 43, 0.78) 48%, rgba(253, 164, 175, 0.65) 100%)',
          mixBlendMode: 'color'
        }}
      />

      {/* Soft obsidian & rose atmospheric veil for depth and text legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 48% at 50% 18%, rgba(136, 19, 55, 0.22), transparent 72%), radial-gradient(52% 42% at 84% 78%, rgba(190, 18, 60, 0.14), transparent 70%), linear-gradient(180deg, rgba(10, 5, 7, 0.48) 0%, rgba(20, 10, 14, 0.34) 50%, rgba(10, 5, 7, 0.68) 100%)'
        }}
      />
    </div>
  );
}
