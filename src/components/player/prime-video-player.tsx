
'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, SkipForward, PictureInPicture, Clapperboard } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';

interface PrimeVideoPlayerProps {
  src: string;
  poster: string;
  onEnded: () => void;
  onNextEpisodeClick: () => void;
  hasNextEpisode: boolean;
  onFullScreenChange: (isFullScreen: boolean) => void;
  autoPlay?: boolean;
  onProgressMilestone?: (url: string) => void;
}

export function PrimeVideoPlayer({ src, poster, onEnded, onNextEpisodeClick, hasNextEpisode, onFullScreenChange, autoPlay = false, onProgressMilestone }: PrimeVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [showNextEpisodeButton, setShowNextEpisodeButton] = useState(false);
  const [isPipAvailable, setIsPipAvailable] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasTracked, setHasTracked] = useState(false);
  
  const [isFullScreen, setIsFullScreen] = useState(false);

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

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Reset state for new video source
    video.src = src;
    setIsPlaying(autoPlay);
    setProgress(0);
    setDuration(0);
    setIsReady(false);
    setHasTracked(false);

    video.load();

  }, [src, autoPlay]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    setIsPipAvailable(document.pictureInPictureEnabled);

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onVolumeChange = () => {
        if (!video) return;
        setIsMuted(video.muted);
        setVolume(video.volume);
    };
    const onTimeUpdate = () => {
        if (!video) return;
        setProgress(video.currentTime);
        if (hasNextEpisode && video.duration > 0 && (video.currentTime / video.duration) >= 0.95) {
            setShowNextEpisodeButton(true);
        } else {
            setShowNextEpisodeButton(false);
        }
        
        if (onProgressMilestone && !hasTracked && video.duration > 0 && (video.currentTime / video.duration) >= 0.95) {
            onProgressMilestone(video.src);
            setHasTracked(true);
        }
    };
    const onLoadedMetadata = () => {
        if (!video) return;
        setDuration(video.duration);
    };
    const onCanPlay = () => {
        setIsReady(true);
        if (autoPlay) {
            video.play().catch(e => console.error("Autoplay was prevented on canplay:", e));
        }
    };
    const onError = (e: Event) => {
        console.error("Video Error:", e);
    };
    const onFullscreenChange = () => {
        const isFs = !!document.fullscreenElement;
        setIsFullScreen(isFs);
        onFullScreenChange(isFs);
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('ended', onEnded);
    video.addEventListener('volumechange', onVolumeChange);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('error', onError);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    
    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('volumechange', onVolumeChange);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('error', onError);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [src, autoPlay, hasNextEpisode, onEnded, onFullScreenChange, onProgressMilestone, hasTracked]);


  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const newMuted = !video.muted;
    video.muted = newMuted;
    if (!newMuted && video.volume === 0) {
        video.volume = 0.5;
    }
  }, []);

  const handleVolumeChange = useCallback((newVolume: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = newVolume;
    video.muted = newVolume === 0;
  }, []);

  const handleTimeSliderChange = useCallback((newProgress: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = newProgress;
  }, []);

  const toggleFullScreen = useCallback(() => {
    const container = playerContainerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  }, []);

  const togglePictureInPicture = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.readyState === 0) {
      console.warn("Cannot enter PiP mode: video metadata not loaded.");
      return;
    }
      
    try {
        if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
        } else if (document.pictureInPictureEnabled) {
            await video.requestPictureInPicture();
        }
    } catch(err) {
        console.error("PiP failed: ", err);
    }
  }, []);


  useEffect(() => {
    const container = playerContainerRef.current;
    if (!container) return;
    
    const hideControls = () => {
      if (videoRef.current?.paused) return;
      setShowControls(false);
    }
    
    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
        }
        controlsTimeoutRef.current = setTimeout(hideControls, 3000);
    };
    
    container.addEventListener('mousemove', handleMouseMove);
    handleMouseMove();

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
      
      switch (event.code) {
        case 'Space': case 'KeyK': event.preventDefault(); togglePlayPause(); break;
        case 'KeyM': toggleMute(); break;
        case 'KeyF': event.preventDefault(); toggleFullScreen(); break;
        case 'KeyI': event.preventDefault(); if (isPipAvailable && isReady) togglePictureInPicture(); break;
        case 'ArrowLeft': event.preventDefault(); videoRef.current && (videoRef.current.currentTime -= 10); break;
        case 'ArrowRight': event.preventDefault(); videoRef.current && (videoRef.current.currentTime += 10); break;
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayPause, toggleMute, toggleFullScreen, isPipAvailable, isReady, togglePictureInPicture]);

  return (
    <div 
        ref={playerContainerRef} 
        className={cn(
            "relative w-full aspect-video bg-black rounded-lg overflow-hidden group [box-shadow:0_0_20px_rgba(255,255,255,0.5)]",
            isFullScreen && !showControls && "cursor-none"
        )}
    >
      <video
        ref={videoRef}
        poster={poster}
        className="w-full h-full object-contain"
        onClick={togglePlayPause}
        onDoubleClick={toggleFullScreen}
        playsInline
      />
      
      {showNextEpisodeButton && (
        <div className="absolute bottom-20 right-4 z-20">
            <Button onClick={onNextEpisodeClick} size="lg">
                <SkipForward className="mr-2 h-5 w-5" />
                Következő Rész
            </Button>
        </div>
      )}

      <div className={cn(
        "absolute inset-0 transition-opacity duration-300",
        showControls ? "opacity-100" : "opacity-0 pointer-events-none"
      )}>
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent p-4">
            <div className="flex items-center gap-2 text-xl font-bold text-white/80 opacity-80 pointer-events-none">
                <Clapperboard className="h-6 w-6" />
                <span>StreamOne</span>
            </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 text-white">
          
           <input
              type="range"
              min={0}
              max={duration || 1}
              value={progress}
              onChange={(e) => handleTimeSliderChange(Number(e.target.value))}
              className="video-slider"
              style={{ '--progress-percent': `${duration > 0 ? (progress / duration) * 100 : 0}%` } as React.CSSProperties}
            />

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1 sm:gap-2">
              <button onClick={togglePlayPause} className="p-1 sm:p-2">
                {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6"/> : <Play className="w-5 h-5 sm:w-6 sm:h-6"/>}
              </button>
              
              {hasNextEpisode && (
                <button onClick={onNextEpisodeClick} className="p-1 sm:p-2">
                  <SkipForward className="w-5 h-5 sm:w-6 sm:h-6"/>
                </button>
              )}

              <div className="flex items-center gap-2 group/volume w-28 sm:w-32">
                  <button onClick={toggleMute} className="p-1 sm:p-2">
                      {isMuted ? <VolumeX className="w-5 h-5 sm:w-6 sm:h-6"/> : <Volume2 className="w-5 h-5 sm:w-6 sm:h-6"/>}
                  </button>
                  <div className="flex-grow opacity-0 group-hover/volume:opacity-100 transition-opacity duration-300">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      className="video-slider"
                       style={{ '--progress-percent': `${isMuted ? 0 : volume * 100}%` } as React.CSSProperties}
                    />
                  </div>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
                <span className="text-xs sm:text-sm font-mono">{formatTime(progress)} / {formatTime(duration)}</span>
                {isPipAvailable && (
                    <button onClick={togglePictureInPicture} className="p-1 sm:p-2 disabled:opacity-50" disabled={!isReady}>
                        <PictureInPicture className="w-5 h-5 sm:w-6 sm:h-6"/>
                    </button>
                )}
                <button onClick={toggleFullScreen} className="p-1 sm:p-2">
                    {isFullScreen ? <Minimize className="w-5 h-5 sm:w-6 sm:h-6"/> : <Maximize className="w-5 h-5 sm:w-6 sm:h-6"/>}
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
