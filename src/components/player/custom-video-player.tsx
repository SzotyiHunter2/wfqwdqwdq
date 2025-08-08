
'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipForward } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';

interface PrimeVideoPlayerProps {
  src: string;
  poster: string;
  onEnded: () => void;
  hasNextEpisode: boolean;
}

export function PrimeVideoPlayer({ src, poster, onEnded, hasNextEpisode }: PrimeVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return '00:00';
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');
    return hours > 0
      ? `${hours}:${formattedMinutes}:${formattedSeconds}`
      : `${formattedMinutes}:${formattedSeconds}`;
  };

  const togglePlayPause = useCallback(() => {
    if (videoRef.current?.paused) {
      videoRef.current.play();
    } else {
      videoRef.current?.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;
    const newMuted = !videoRef.current.muted;
    videoRef.current.muted = newMuted;
    if (!newMuted && videoRef.current.volume === 0) {
        videoRef.current.volume = 0.5;
        setVolume(0.5);
    }
  }, []);
  
  const handleVolumeChange = (newVolume: number[]) => {
    const vol = newVolume[0];
    setVolume(vol);
    if (videoRef.current) {
      videoRef.current.volume = vol;
      videoRef.current.muted = vol === 0;
      setIsMuted(vol === 0);
    }
  };

  const handleTimeSliderChange = (newProgress: number[]) => {
     if (videoRef.current) {
        const newTime = newProgress[0];
        videoRef.current.currentTime = newTime;
        setProgress(newTime);
     }
  }

  const toggleFullScreen = useCallback(() => {
    const container = playerContainerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
        container.requestFullscreen().catch(err => {
            console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
  }, []);


  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onVolumeChange = () => {
        setIsMuted(video.muted);
        setVolume(video.volume);
    };
    const onTimeUpdate = () => setProgress(video.currentTime);
    const onLoadedMetadata = () => setDuration(video.duration);
    
    const onFullscreenChange = () => {
        const isCurrentlyFullScreen = !!document.fullscreenElement;
        setIsFullScreen(isCurrentlyFullScreen);
    };


    const hideControls = () => {
      if (video.paused) return;
      setShowControls(false);
    }

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
        }
        controlsTimeoutRef.current = setTimeout(hideControls, 3000);
      };

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
      
      switch (event.code) {
        case 'Space': case 'KeyK': event.preventDefault(); togglePlayPause(); break;
        case 'KeyM': toggleMute(); break;
        case 'KeyF': event.preventDefault(); toggleFullScreen(); break;
        case 'ArrowLeft': event.preventDefault(); video.currentTime -= 10; break;
        case 'ArrowRight': event.preventDefault(); video.currentTime += 10; break;
      }
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);
    video.addEventListener('volumechange', onVolumeChange);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    playerContainerRef.current?.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    // Initial setup
    handleMouseMove();

    return () => {
      if (video) {
        // Explicitly pause the video on cleanup to prevent audio from continuing.
        video.pause();

        video.removeEventListener('play', onPlay);
        video.removeEventListener('pause', onPause);
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('volumechange', onVolumeChange);
        video.removeEventListener('timeupdate', onTimeUpdate);
        video.removeEventListener('loadedmetadata', onLoadedMetadata);
      }
      
      const container = playerContainerRef.current;
      if (container) {
          container.removeEventListener('mousemove', handleMouseMove);
      }
      
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      
      if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [src, onEnded, togglePlayPause, toggleMute, toggleFullScreen]);

  return (
    <div ref={playerContainerRef} className="relative w-full aspect-video bg-black rounded-lg overflow-hidden group">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-contain"
        onClick={togglePlayPause}
        onDoubleClick={toggleFullScreen}
        autoPlay
      />

      <div className={cn(
        "absolute inset-0 transition-opacity duration-300",
        showControls ? "opacity-100" : "opacity-0 pointer-events-none"
      )}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 text-white">
          
          <Slider
            min={0}
            max={duration || 1}
            step={1}
            value={[progress]}
            onValueChange={handleTimeSliderChange}
            className="w-full mb-2"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <button onClick={togglePlayPause} className="p-2">
                {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6"/> : <Play className="w-5 h-5 sm:w-6 sm:h-6"/>}
              </button>
              
              {hasNextEpisode && (
                <button onClick={onEnded} className="p-2">
                  <SkipForward className="w-5 h-5 sm:w-6 sm:h-6"/>
                </button>
              )}

              <div className="flex items-center gap-2 group/volume w-32">
                  <button onClick={toggleMute} className="p-2">
                      {isMuted ? <VolumeX className="w-5 h-5 sm:w-6 sm:h-6"/> : <Volume2 className="w-5 h-5 sm:w-6 sm:h-6"/>}
                  </button>
                  <Slider
                    min={0}
                    max={1}
                    step={0.05}
                    value={[isMuted ? 0 : volume]}
                    onValueChange={handleVolumeChange}
                    className="w-full opacity-0 group-hover/volume:opacity-100 transition-opacity duration-300"
                  />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
                <span className="text-xs sm:text-sm font-mono">{formatTime(progress)} / {formatTime(duration)}</span>
                <button onClick={toggleFullScreen} className="p-2">
                    {isFullScreen ? <Minimize className="w-5 h-5 sm:w-6 sm:h-6"/> : <Maximize className="w-5 h-5 sm:w-6 sm:h-6"/>}
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
