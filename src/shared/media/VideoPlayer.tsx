import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Settings,
  Clock,
  Video,
  Sparkles,
  AlertCircle,
  Terminal,
  X
} from 'lucide-react';

export interface VideoPlayerProps {
  title: string;
  duration?: string;
  videoUrl?: string;
  poster?: string;
  onEnded?: () => void;
  className?: string;
  /** Editor rendered inside the player (beside the video, incl. in fullscreen) */
  idePanel?: React.ReactNode;
  ideOpen?: boolean;
  onIdeOpenChange?: (open: boolean) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  title,
  duration = '25:40',
  videoUrl,
  onEnded,
  className = '',
  idePanel,
  ideOpen = false,
  onIdeOpenChange
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [hasError, setHasError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Track fullscreen state so controls can reflect it (both player variants)
  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  // Fullscreen applies to the whole player container so the custom controls stay visible
  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  };

  const panelActive = Boolean(idePanel) && ideOpen;
  // Fullscreen: editor sits BESIDE the video (2:1 split) — Normal: editor is a full-width section UNDER the video
  const sideBySide = panelActive && isFullscreen;
  const stackedBelow = panelActive && !isFullscreen;

  // IDE side panel: stays mounted (hidden when closed) so the code survives open/close and fullscreen switches
  const ideAside = idePanel ? (
    <aside
      className={`flex flex-col min-h-0 overflow-y-auto bg-slate-950 ${
        sideBySide ? 'border-s border-white/10' : 'border-t border-white/10'
      } ${stackedBelow ? 'h-[540px] shrink-0' : ''} ${ideOpen ? '' : 'hidden'}`}
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 shrink-0">
        <span className="text-xs font-bold text-white flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>محرر الأكواد</span>
        </span>
        <button
          type="button"
          onClick={() => onIdeOpenChange?.(false)}
          className="p-1 rounded-md text-slate-300 hover:bg-white/10 transition-colors cursor-pointer"
          title="إغلاق المحرر"
          aria-label="إغلاق المحرر"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3 flex-1 min-h-0 flex flex-col">{idePanel}</div>
    </aside>
  ) : null;

  // Floating IDE toggle — only shown while fullscreen (the page header button is out of view)
  const ideFab = isFullscreen && (idePanel || onIdeOpenChange) ? (
    <button
      type="button"
      onClick={() => onIdeOpenChange?.(!ideOpen)}
      className="absolute top-4 left-4 z-30 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-sm transition-colors cursor-pointer"
      title="محرر الأكواد"
    >
      <Terminal className="w-4 h-4 text-emerald-400" />
      <span>{ideOpen ? 'إخفاء المحرر' : 'محرر الأكواد'}</span>
    </button>
  ) : null;

  // Check if videoUrl is missing or errored
  const isDummyOrMissing = !videoUrl || hasError;

  if (isDummyOrMissing) {
    return (
      <div
        ref={containerRef}
        className={`rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden shadow-md ${className} ${isFullscreen ? 'rounded-none border-0 bg-slate-950' : ''}`}
      >
        <div className={`${sideBySide ? 'grid grid-cols-1 lg:grid-cols-3 items-stretch' : ''} ${isFullscreen ? 'h-full grid-rows-[minmax(0,1fr)]' : ''}`}>
          <div className={`${sideBySide ? 'lg:col-span-2 min-w-0' : ''} ${isFullscreen ? 'h-full min-h-0' : ''}`}>
            <div className={`relative w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-10 flex flex-col items-center justify-center text-center ${isFullscreen ? 'h-full' : 'aspect-video'}`}>
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mb-4 shadow-lg">
            <Video className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>فيديو الشرح المعتمد قيد الإعداد النهائي</span>
          </div>

          <h3 className="text-base sm:text-xl font-heading font-bold text-white max-w-lg mb-2">
            {title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed font-body">
            يجري حالياً تجهيز ورفع تسجيلات الشرح الرقمي المعتمدة بدقة عالية وفق أحدث تعديلات وزارة التربية والتعليم. يمكنك الآن دراسة الشرح التفصيلي والملخص التفاعلي أدناه وخوض الاختبار التقييمي.
          </p>

          <div className="mt-4 flex items-center gap-4 text-xs text-slate-400 font-body">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              المدة المقدرة: {duration}
            </span>
            <span>•</span>
            <span className="text-emerald-400 font-medium">الشرح النظري والأسئلة متاحة بالكامل</span>
          </div>

          {/* Fullscreen toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="absolute bottom-4 left-4 z-10 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-colors cursor-pointer"
            title={isFullscreen ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'}
            aria-label={isFullscreen ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {ideFab}
        </div>
          </div>

          {ideAside}
        </div>
      </div>
    );
  }

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => setHasError(true));
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 1;
    setProgress((current / dur) * 100);

    const mins = Math.floor(current / 60);
    const secs = Math.floor(current % 60);
    setCurrentTime(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekPercentage = Number(e.target.value);
    const dur = videoRef.current.duration || 1;
    videoRef.current.currentTime = (seekPercentage / 100) * dur;
    setProgress(seekPercentage);
  };

  const handleSpeedChange = () => {
    if (!videoRef.current) return;
    const speeds = [1, 1.25, 1.5, 2];
    const nextIndex = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
    const nextSpeed = speeds[nextIndex];
    videoRef.current.playbackRate = nextSpeed;
    setPlaybackSpeed(nextSpeed);
  };

  return (
    <div
      ref={containerRef}
      className={`rounded-[24px] border border-[var(--line)] bg-slate-950 overflow-hidden shadow-xl ${className} ${isFullscreen ? 'rounded-none border-0' : ''}`}
    >
      <div className={`${sideBySide ? 'grid grid-cols-1 lg:grid-cols-3 items-stretch' : ''} ${isFullscreen ? 'h-full grid-rows-[minmax(0,1fr)]' : ''}`}>
        <div className={`${sideBySide ? 'lg:col-span-2 min-w-0' : ''} ${isFullscreen ? 'h-full min-h-0' : ''}`}>
          {/* Video Display Container */}
          <div className={`relative w-full bg-slate-950 flex items-center justify-center group overflow-hidden ${isFullscreen ? 'h-full' : 'aspect-video'}`}>
        <video
          ref={videoRef}
          src={videoUrl}
          onError={() => setHasError(true)}
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => {
            setIsPlaying(false);
            onEnded?.();
          }}
          className="w-full h-full object-cover"
        />

        {/* Center Big Play Button Overlay when paused */}
        {!isPlaying && (
          <button
            type="button"
            onClick={togglePlay}
            className="absolute z-20 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-2xl backdrop-blur-sm transform hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer"
            aria-label="تشغيل الفيديو"
          >
            <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-0.5 fill-white" />
          </button>
        )}

        {/* Gradient Overlay for controls */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none" />

        {/* Custom Controls Bar */}
        <div className="absolute bottom-0 inset-x-0 p-3 sm:p-5 text-white z-10 flex flex-col gap-2.5">
          {/* Progress Scrub Bar */}
          <div className="relative w-full flex items-center">
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={handleSeek}
              className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            {/* Left Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
              </button>

              <button
                onClick={toggleMute}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
              >
                {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
              </button>

              <span className="text-[11px] font-mono text-slate-300">
                {currentTime} / {duration}
              </span>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleSpeedChange}
                className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 transition-colors font-mono text-xs font-bold"
                title="سرعة التشغيل"
              >
                {playbackSpeed}x
              </button>

              <button
                onClick={toggleFullscreen}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                title={isFullscreen ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {ideFab}
      </div>

      {ideAside}
      </div>
      </div>
    </div>
  );
};

