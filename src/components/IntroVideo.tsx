import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";

const introSeenKey = "minahtech-opening-seen";

export function shouldShowIntro(reducedMotion: boolean | null) {
  if (reducedMotion) return false;
  try {
    return sessionStorage.getItem(introSeenKey) !== "true";
  } catch {
    return true;
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(introSeenKey, "true");
  } catch {
    // The intro still completes normally when session storage is unavailable.
  }
}

export default function IntroVideo({
  open,
  onComplete,
}: {
  open: boolean;
  onComplete: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    setMuted(false);
    void video.play().then(
      () => setPlaying(true),
      (error: unknown) => {
        console.info(
          "Audible autoplay was blocked; use the play control to start the intro with sound.",
          error,
        );
        setPlaying(false);
      },
    );
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onComplete();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onComplete]);

  useEffect(() => {
    if (reduced && open) onComplete();
  }, [open, onComplete, reduced]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      );
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <AnimatePresence>
      {open && !reduced && (
        <motion.section
          className="opening-intro"
          role="dialog"
          aria-modal="true"
          aria-labelledby="opening-intro-title"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.025,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          <video
            ref={videoRef}
            className="opening-intro-video"
            src="/images/opening.mp4"
            autoPlay
            muted={muted}
            playsInline
            preload="auto"
            aria-hidden="true"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={onComplete}
            onError={onComplete}
          />
          <div className="opening-intro-shade" aria-hidden="true" />
          <div className="opening-intro-top">
            <p id="opening-intro-title">MINAH TECH</p>
            <button
              type="button"
              className="opening-skip"
              onClick={onComplete}
              autoFocus
            >
              Skip intro <ArrowRight size={16} />
            </button>
          </div>
          <div className="opening-intro-bottom">
            <p>Digital experiences, built to move you forward.</p>
            <div className="opening-controls" aria-label="Opening video controls">
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={playing ? "Pause intro video" : "Play intro video"}
              >
                {playing ? <Pause size={17} /> : <Play size={17} />}
              </button>
              <button
                type="button"
                onClick={() => setMuted((value) => !value)}
                aria-label={muted ? "Enable intro sound" : "Mute intro sound"}
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
