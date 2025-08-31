import { useState } from 'react';

import { Button } from "../components/ui/button.tsx";
import { Card } from "../components/ui/card.tsx";
import { Link } from "wouter";
import { Upload, Wand2, Globe } from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import StoriesCarousel from "../components/app/StoriesCarousel.tsx";
import VideoModal from "../components/app/VideoModal.tsx";
// Sample stories data for development
const stories = [
  {
    id: 'story1',
    title: 'Aditya Blue Art Pottery',
    artisan: 'Girdhari',
    location: 'Jaipur',
    quote: 'The city maybe known as the Pink City, but their traditional blue pottery is just as stunning',
    thumbnail: '/stories/blue-pottery-thumb.jpg',
    video: '/stories/blue-pottery.mp4'
  }
];

const sourcesById = {
  story1: [
    { type: 'video', url: '/stories/blue-pottery.mp4' }
  ]
};

export default function Home() {
  const { user, isAuthenticated, signOut } = useAuth();
  const [selectedStory, setSelectedStory] = useState(null);
  
  const handleLogout = () => {
    signOut();
  };

  const handlePlayStory = (storyId) => {
    const story = stories.find(s => s.id === storyId);
    if (story) {
      setSelectedStory({
        ...story,
        sources: sourcesById[storyId] || []
      });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">

      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-playfair font-bold text-neutral-800 mb-4">
            Empower Your <span className="gradient-text">Craft</span>,{" "}
            <span className="gradient-text">Expand</span> Your{" "}
            <span className="gradient-text">Reach</span>
          </h1>
          <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
            ArtEnsemble helps local creators share their stories and reach global
            markets through AI-powered tools that transform your craft into
            compelling digital content.
          </p>
          <div className="flex justify-center gap-4 mt-8">
            <Link to={isAuthenticated ? "/upload" : "/signin"}>
              <Button size="lg" className="bg-coral-500 hover:bg-coral-600">
                Start Your Journey
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="border-coral-500 text-coral-500 hover:bg-coral-50"
            >
              Watch Demo
            </Button>
          </div>
        </div>

        <div className="text-center mb-12">
          <h2 className="text-3xl font-playfair font-bold text-neutral-800 mb-6">
            Hear more from our <span className="text-coral-500">Karigars</span>
          </h2>
          <StoriesCarousel stories={stories} onPlay={handlePlayStory} />
        </div>

        <div className="text-center mb-16">
          <h2 className="text-3xl font-playfair font-bold text-neutral-800 mb-4">
            Transform Your Craft with{" "}
            <span className="text-coral-500">AI Power</span>
          </h2>
          <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
            Our intelligent platform takes your raw content and transforms it into
            professional, market-ready presentations that capture your unique story.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="mb-4">
              <Upload className="h-8 w-8 text-coral-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Smart Upload System</h3>
            <p className="text-neutral-600">
              Upload images, audio, or text. Our AI analyzes your content to
              understand your craft and generate compelling product stories.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="mb-4">
              <Wand2 className="h-8 w-8 text-coral-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">AI Content Generation</h3>
            <p className="text-neutral-600">
              Automatically generate professional titles, descriptions, and
              marketing content that showcases your work's unique value.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="mb-4">
              <Globe className="h-8 w-8 text-coral-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Global Marketplace</h3>
            <p className="text-neutral-600">
              Publish directly to Amazon, Shopify, or our curated marketplace with
              one click. Reach customers worldwide effortlessly.
            </p>
          </Card>
        </div>
        </div>
      </main>

      <VideoModal
        open={!!selectedStory}
        story={selectedStory}
        onClose={() => setSelectedStory(null)}
        onWatched={(id, pct) => console.log('story_watched', { id, pct })}
      />
    </div>
  );
}
