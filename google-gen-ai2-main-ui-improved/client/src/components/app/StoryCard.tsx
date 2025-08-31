import { Button } from "@/components/ui/button";
import { PlayCircle } from "lucide-react";

interface Story {
  id: string;
  title: string;
  quote: string;
  artisan: string;
  craft: string;
  region: string;
  posterUrl: string;
  durationSec?: number;
}

interface StoryCardProps {
  story: Story;
  onPlay: (id: string) => void;
}

export default function StoryCard({ story, onPlay }: StoryCardProps) {
  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="group relative flex flex-col lg:flex-row gap-4 rounded-lg overflow-hidden transition-transform duration-300 hover:scale-[1.02]">
      {/* Poster Container */}
      <div className="relative w-full lg:w-[380px] md:w-[320px] aspect-video rounded-md overflow-hidden">
        <img 
          src={story.posterUrl} 
          alt={`${story.artisan}'s story thumbnail`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Play Button Overlay */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute inset-0 m-auto w-12 h-12 bg-black/30 hover:bg-black/50 hover:scale-110 transition-all duration-300"
          onClick={() => onPlay(story.id)}
          aria-label={`Play story: ${story.artisan}, ${story.craft}`}
        >
          <PlayCircle className="w-8 h-8 text-white" />
        </Button>

        {/* Duration Pill */}
        {story.durationSec && (
          <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-black/70 text-white text-sm">
            {formatDuration(story.durationSec)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col justify-center space-y-2 p-2">
        <p className="text-lg font-medium text-neutral-800 line-clamp-2">
          "{story.quote}"
        </p>
        <p className="text-sm text-neutral-600">
          {story.artisan} - {story.craft} - {story.region}
        </p>
      </div>
    </div>
  );
}