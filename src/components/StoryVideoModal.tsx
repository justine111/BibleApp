import { useEffect, useRef, useState, useCallback } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  BookOpen,
  Maximize2,
  Minimize2,
  Subtitles,
} from 'lucide-react';
import { BibleStory } from '../data/bibleCatalog';

interface StoryVideoModalProps {
  story: BibleStory | null;
  onClose: () => void;
  onReadChapter: (bookId: string, chapter: number) => void;
}

export function StoryVideoModal({ story, onClose, onReadChapter }: StoryVideoModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const lastSpokenSceneRef = useRef<number>(-1);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const totalDuration = story ? story.scenes.reduce((acc, s) => acc + s.durationSec, 0) : 24;

  // Determine active scene from elapsedSec
  let accumulated = 0;
  let activeSceneIdx = 0;
  let sceneProgress = 0;
  if (story) {
    for (let i = 0; i < story.scenes.length; i++) {
      const dur = story.scenes[i].durationSec;
      if (elapsedSec <= accumulated + dur || i === story.scenes.length - 1) {
        activeSceneIdx = i;
        sceneProgress = Math.min(1, Math.max(0, (elapsedSec - accumulated) / dur));
        break;
      }
      accumulated += dur;
    }
  }
  const activeScene = story?.scenes[activeSceneIdx];

  const stopNarration = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Gentle ambient chord synthesizer for cinematic story warmth
  const stopAmbientSound = useCallback(() => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
      gainNodeRef.current = null;
    }
  }, []);

  const ensureAmbientSound = useCallback(() => {
    if (isMuted || !isPlaying || typeof window === 'undefined') return;
    if (audioCtxRef.current) {
      if (gainNodeRef.current) gainNodeRef.current.gain.value = 0.035;
      return;
    }
    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const master = ctx.createGain();
      master.gain.value = 0.035;
      master.connect(ctx.destination);

      const freqs = [146.83, 220.0, 293.66]; // Warm D-A-D fifths drone
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        osc.connect(master);
        osc.start();
      });

      audioCtxRef.current = ctx;
      gainNodeRef.current = master;
    } catch {
      // Ignore Web Audio blocks
    }
  }, [isMuted, isPlaying]);

  useEffect(() => {
    if (!story) return;
    setElapsedSec(0);
    setIsPlaying(true);
    lastSpokenSceneRef.current = -1;

    if (story.imagePath) {
      const img = new Image();
      img.src = story.imagePath;
      img.onload = () => {
        imageRef.current = img;
      };
    } else {
      imageRef.current = null;
    }

    return () => {
      stopNarration();
      stopAmbientSound();
    };
  }, [story, stopNarration, stopAmbientSound]);

  // Speak story scene caption when scene changes
  useEffect(() => {
    if (!story || !isPlaying || isMuted) {
      stopNarration();
      if (gainNodeRef.current) gainNodeRef.current.gain.value = 0;
      return;
    }
    ensureAmbientSound();

    if (lastSpokenSceneRef.current !== activeSceneIdx && activeScene) {
      lastSpokenSceneRef.current = activeSceneIdx;
      if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        try {
          window.speechSynthesis.cancel();
          const utt = new SpeechSynthesisUtterance(activeScene.caption);
          utt.rate = Math.min(1.3, playbackSpeed * 0.95);
          window.speechSynthesis.speak(utt);
        } catch {
          // Ignore speech errors
        }
      }
    }
  }, [
    story,
    isPlaying,
    isMuted,
    activeSceneIdx,
    activeScene,
    playbackSpeed,
    ensureAmbientSound,
    stopNarration,
  ]);

  // Real-time 60fps Canvas Video Renderer
  useEffect(() => {
    if (!story) return;
    let rafId = 0;
    let lastTs = performance.now();

    const particles = Array.from({ length: 28 }, (_, idx) => ({
      x: (idx * 37) % 100,
      y: (idx * 61) % 100,
      r: 1.2 + (idx % 3) * 0.9,
      speed: 0.8 + (idx % 4) * 0.45,
      alpha: 0.25 + (idx % 5) * 0.1,
    }));

    const renderFrame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if (isPlaying) {
        setElapsedSec((prev) => {
          const next = prev + dt * playbackSpeed;
          if (next >= totalDuration) {
            lastSpokenSceneRef.current = -1;
            return 0;
          }
          return next;
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Background gradient fallback or base
          const grad = ctx.createLinearGradient(0, 0, w, h);
          grad.addColorStop(0, story.palette[0]);
          grad.addColorStop(0.55, story.palette[1]);
          grad.addColorStop(1, story.palette[2]);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          const img = imageRef.current;
          if (img && img.complete && activeScene) {
            const ease = sceneProgress * sceneProgress * (3 - 2 * sceneProgress);
            const scale =
              activeScene.panFrom.scale +
              (activeScene.panTo.scale - activeScene.panFrom.scale) * ease;
            const offsetX =
              activeScene.panFrom.x + (activeScene.panTo.x - activeScene.panFrom.x) * ease;
            const offsetY =
              activeScene.panFrom.y + (activeScene.panTo.y - activeScene.panFrom.y) * ease;

            ctx.save();
            ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
            ctx.scale(scale, scale);

            const imgRatio = img.width / img.height;
            const canvasRatio = w / h;
            let drawW = w;
            let drawH = h;
            if (imgRatio > canvasRatio) {
              drawH = h;
              drawW = h * imgRatio;
            } else {
              drawW = w;
              drawH = w / imgRatio;
            }
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
          } else {
            // Bespoke animated light rays & waves for vector-driven stories
            const t = now * 0.0005;
            ctx.save();
            for (let i = 0; i < 4; i++) {
              const rayGrad = ctx.createRadialGradient(
                w * (0.3 + 0.15 * Math.sin(t + i)),
                h * 0.2,
                20,
                w * 0.5,
                h * 0.6,
                w * 0.7
              );
              rayGrad.addColorStop(0, 'rgba(253, 224, 140, 0.22)');
              rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = rayGrad;
              ctx.fillRect(0, 0, w, h);
            }
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.lineWidth = 2;
            for (let row = 0; row < 5; row++) {
              ctx.beginPath();
              const baseY = h * (0.58 + row * 0.07);
              for (let x = 0; x <= w; x += 20) {
                const y = baseY + Math.sin(x * 0.012 + t * 2 + row) * 8;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
            }
            ctx.restore();
          }

          // Scene mood tint & atmospheric dust motes
          if (activeScene) {
            ctx.fillStyle = activeScene.moodColor;
            ctx.fillRect(0, 0, w, h);
          }

          const tSec = now * 0.001;
          for (const p of particles) {
            const px = ((p.x + tSec * p.speed * 1.4) % 100) * (w / 100);
            const py = ((p.y - tSec * p.speed * 1.1 + 1000) % 100) * (h / 100);
            ctx.beginPath();
            ctx.arc(px, py, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 244, 214, ${p.alpha})`;
            ctx.fill();
          }

          // Measured bottom contrast scrim for captions
          const scrim = ctx.createLinearGradient(0, h * 0.45, 0, h);
          scrim.addColorStop(0, 'rgba(10, 12, 16, 0)');
          scrim.addColorStop(0.65, 'rgba(10, 12, 16, 0.55)');
          scrim.addColorStop(1, 'rgba(10, 12, 16, 0.9)');
          ctx.fillStyle = scrim;
          ctx.fillRect(0, 0, w, h);
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [story, isPlaying, playbackSpeed, totalDuration, activeScene, sceneProgress]);

  if (!story) return null;

  const progressPct = Math.min(100, (elapsedSec / totalDuration) * 100);

  const toggleFullscreen = () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      stageRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Story video: ${story.title}`}
    >
      <div
        ref={stageRef}
        className="w-full max-w-4xl bg-[#111317] text-stone-100 rounded-2xl overflow-hidden border border-stone-800 shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-800">
          <div className="min-w-0">
            <p className="text-xs text-stone-400">
              {story.reference} · {story.testament}
            </p>
            <h2 className="font-display text-lg font-semibold truncate">{story.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopNarration();
              stopAmbientSound();
              onClose();
            }}
            aria-label="Close video player"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-video bg-stone-950 overflow-hidden">
          <canvas ref={canvasRef} width={1280} height={720} className="w-full h-full object-cover" />

          {showCaptions && activeScene && (
            <div className="absolute inset-x-0 bottom-4 px-6 sm:px-10 text-center pointer-events-none">
              <p className="text-xs font-medium text-[#E6B873] mb-1.5">{activeScene.heading}</p>
              <p className="font-display text-base sm:text-xl text-white leading-snug max-w-2xl mx-auto drop-shadow">
                {activeScene.caption}
              </p>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-4 bg-[#15181E]">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-code tabular-nums text-stone-400 w-10">
              0:{Math.floor(elapsedSec).toString().padStart(2, '0')}
            </span>
            <input
              type="range"
              min={0}
              max={totalDuration}
              step={0.1}
              value={elapsedSec}
              aria-label="Seek story timeline"
              onChange={(e) => {
                lastSpokenSceneRef.current = -1;
                setElapsedSec(parseFloat(e.target.value));
              }}
              className="flex-1 accent-[#D4A359] cursor-pointer"
            />
            <span className="text-xs font-mono-code tabular-nums text-stone-400 w-10 text-right">
              0:{totalDuration.toString().padStart(2, '0')}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="min-h-[44px] px-4 rounded-xl bg-[#D4A359] hover:bg-[#C28F42] text-stone-950 font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMuted((m) => {
                    if (!m) stopNarration();
                    return !m;
                  });
                }}
                aria-label={isMuted ? 'Unmute story audio' : 'Mute story audio'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-stone-700 hover:bg-stone-800 transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setShowCaptions((c) => !c)}
                aria-label="Toggle captions"
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  showCaptions
                    ? 'border-[#D4A359] text-[#D4A359]'
                    : 'border-stone-700 text-stone-300 hover:bg-stone-800'
                }`}
              >
                <Subtitles className="w-4 h-4" />
                <span>Captions</span>
              </button>

              <button
                type="button"
                onClick={() => setPlaybackSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 0.75 : 1))}
                className="min-h-[44px] px-3 rounded-xl border border-stone-700 hover:bg-stone-800 text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0"
              >
                {playbackSpeed}x
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-stone-700 hover:bg-stone-800 transition-colors"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                stopNarration();
                stopAmbientSound();
                onClose();
                onReadChapter(story.bookId, story.chapter);
              }}
              className="min-h-[44px] px-4 rounded-xl border border-stone-700 hover:bg-stone-800 text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-[#D4A359]" />
              <span>Read {story.reference.split(':')[0]}</span>
            </button>
          </div>

          <div className="sr-only" aria-live="polite">
            Playing {Math.round(progressPct)}%
          </div>
        </div>
      </div>
    </div>
  );
}
