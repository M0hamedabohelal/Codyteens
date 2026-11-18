import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Settings,
  Clock,
  Video,
  Sparkles,
  AlertCircle
} from 'lucide-react';

export interface VideoPlayerProps {
  title: string;
  duration?: string;
  videoUrl?: string;
  poster?: string;
  onEnded?: () => void;
  className?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  title,
  duration = '25:40',
  videoUrl,
  onEnded,
  className = ''
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Check if videoUrl is missing or errored
  const isDummyOrMissing = !videoUrl || hasError;

  if (isDummyOrMissing) {
    return (
      <div className={`rounded-[24px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden shadow-md ${className}`}>
        <div className="relative aspect-video w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-10 flex flex-col items-center justify-center text-center">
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

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      videoRef.current.requestFullscreen?.();
    }
  };

  return (
    <div className={`rounded-[24px] border border-[var(--line)] bg-slate-950 overflow-hidden shadow-xl ${className}`}>
      {/* Video Display Container */}
      <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center group overflow-hidden">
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
                title="ملء الشاشة"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

