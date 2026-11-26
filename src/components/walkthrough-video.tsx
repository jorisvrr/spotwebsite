"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { walkthrough } from "@/config/spot";

/**
 * The SPOT walkthrough as a silent, looping product animation.
 *
 * - No controls, no pointer interaction, no audio track (removed from the file itself).
 * - Reduced motion: the video stays on its poster until the visitor presses play.
 * - A discreet pause button outside the video (WCAG 2.2.2).
 * - Pauses while off screen to save battery.
 */
export function WalkthroughVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // React does not reliably render the muted attribute; set it before any play() call.
    video.muted = true;
    video.defaultMuted = true;

    // The button reflects what the visitor chose (or what reduced motion chose for them),
    // not the automatic off-screen pauses.
    const sync = () => setPaused(userPaused.current || video.paused);
    const onPlay = () => setPaused(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", sync);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tryPlay = () => {
      if (userPaused.current) return;
      // Autoplay blocked: keep showing the poster, without any prompt.
      video.play().catch(sync);
    };
    const stop = () => {
      userPaused.current = true;
      video.pause();
      requestAnimationFrame(sync);
    };

    if (reduce.matches) {
      stop();
      video.currentTime = 0;
    } else {
      tryPlay();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) tryPlay();
        else video.pause();
      },
      { threshold: 0.1 },
    );
    observer.observe(video);

    const onMotionChange = () => {
      if (reduce.matches) stop();
    };
    reduce.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", onMotionChange);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", sync);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (userPaused.current || video.paused) {
      userPaused.current = false;
      video.play().catch(() => {
        userPaused.current = true;
        setPaused(true);
      });
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-[var(--radius-media)] bg-[#5b8ee6] ring-1 ring-line/60">
        <video
          ref={videoRef}
          className="pointer-events-none block aspect-[5/3] h-auto w-full select-none"
          width={walkthrough.width}
          height={walkthrough.height}
          poster={walkthrough.poster}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="auto"
          tabIndex={-1}
          aria-label="Schermopname van SPOT: een foto kiezen, het probleem aangeven, een toelichting en locatie toevoegen en de melding versturen."
          data-testid="walkthrough-video"
        >
          <source src={walkthrough.webm} type="video/webm" />
          <source src={walkthrough.mp4} type="video/mp4" />
        </video>
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-4 text-sm text-muted">
        <span>Opname van het SPOT-prototype. De webapp volgt dezelfde stappen.</span>
        <button
          type="button"
          onClick={toggle}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-1 text-muted transition-colors hover:text-ink"
          data-testid="motion-toggle"
        >
          {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          {paused ? "Afspelen" : "Pauzeren"}
        </button>
      </figcaption>
    </figure>
  );
}
