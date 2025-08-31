import { useEffect, useRef, useState, useMemo } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VideoSource {
  src: string;
  type: string;
  label: string;
}

interface VideoModalProps {
  open: boolean;
  story?: {
    id: string;
    title: string;
    posterUrl: string;
    sources: VideoSource[];
    captions?: string;
  };
  onClose: () => void;
  onWatched?: (id: string, pct: number) => void;
}

// Helpers to handle YouTube URLs
function isYouTubeUrl(url?: string) {
  if (!url) return false;
  return /youtu\.be\/.+|youtube\.com\/(watch\?v=|embed\/).+/.test(url);
}

function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1);
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/watch')) return u.searchParams.get('v');
      if (u.pathname.startsWith('/embed/')) return u.pathname.split('/embed/')[1];
    }
    return null;
  } catch {
    return null;
  }
}

export default function VideoModal({ open, story, onClose, onWatched }: VideoModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasWatchedEnough, setHasWatchedEnough] = useState(false);

  const primarySrc = useMemo(() => story?.sources?.[0]?.src, [story?.sources]);
  const isYouTube = useMemo(() => isYouTubeUrl(primarySrc), [primarySrc]);
  const ytId = useMemo(() => (primarySrc && isYouTube ? extractYouTubeId(primarySrc) : null), [primarySrc, isYouTube]);

  // Track video progress for HTML5 videos only
  useEffect(() => {
    if (!videoRef.current || !story?.id || !onWatched || isYouTube) return;

    const video = videoRef.current;
    let hasTriggeredWatched = false;

    const handleTimeUpdate = () => {
      if (hasTriggeredWatched) return;
      const progress = (video.currentTime / video.duration) * 100;
      if (progress >= 75) {
        hasTriggeredWatched = true;
        setHasWatchedEnough(true);
        onWatched(story.id, progress);
        console.log('story_watched', { id: story.id, pct: progress });
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [story?.id, onWatched, isYouTube]);

  // Reset state when modal closes
  useEffect(() => {
    if (!open) {
      setHasWatchedEnough(false);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
      }
    }
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (open) {
      window.addEventListener('keydown', handleEscape);
      return () => window.removeEventListener('keydown', handleEscape);
    }
  }, [open, onClose]);

  if (!story) return null;

  const handlePlay = () => {
    console.log('story_play', { id: story.id });
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[960px] p-0">
        <div className="relative bg-black rounded-lg overflow-hidden">
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 z-50 text-white hover:bg-white/20"
            onClick={onClose}
          >
            <X className="h-6 w-6" />
          </Button>

          {/* Video player or YouTube embed */}
          {isYouTube && ytId ? (
            <iframe
              className="w-full aspect-video"
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title={story.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video
              ref={videoRef}
              className="w-full aspect-video"
              poster={story.posterUrl}
              controls
              playsInline
              preload="none"
              muted
              onPlay={handlePlay}
            >
              {story.sources.map((source) => (
                <source
                  key={source.label}
                  src={source.src}
                  type={source.type}
                />
              ))}
              {story.captions && (
                <track
                  kind="captions"
                  src={story.captions}
                  srcLang="en"
                  label="English"
                />
              )}
              Your browser doesn't support HTML5 video.
            </video>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}