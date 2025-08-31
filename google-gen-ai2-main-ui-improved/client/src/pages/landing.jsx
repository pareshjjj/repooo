import { useState } from 'react';
import { useLocation } from 'wouter';
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import FeaturesSection from "@/components/features-section";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import StoriesCarousel from "@/components/app/StoriesCarousel";
import VideoModal from "@/components/app/VideoModal";
import { stories, sourcesById } from "@/lib/stories";

export default function Landing() {
  const { user, isAuthenticated } = useAuth();
  const [selectedStory, setSelectedStory] = useState(null);
  
  const [, setLocation] = useLocation();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      setLocation('/upload');
    } else {
      setLocation('/signin');
    }
  };

  const handleSignIn = () => {
    // Opening modal is managed inside Navigation
  };

  const handlePlayStory = (storyId) => {
    const story = stories.find((s) => s.id === storyId);
    if (story) {
      setSelectedStory({
        ...story,
        sources: sourcesById[storyId] || [],
      });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navigation 
        isAuthenticated={isAuthenticated}
        user={user}
        onSignIn={handleSignIn}
        onGetStarted={handleGetStarted}
      />
      <HeroSection onGetStarted={handleGetStarted} />

      {/* Public Artisan Stories section (visible to all visitors) */}
      <section className="py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <StoriesCarousel stories={stories} onPlay={handlePlayStory} layout="split" />
        </div>
      </section>

      {/* Image/cards section shown in screenshot (Features) */}
      <FeaturesSection />
      
      {/* Call to Action Section */}
      <section className="py-24 bg-gradient-to-br from-primary-50 to-accent-300/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-playfair font-bold text-neutral-800 mb-6">
            Ready to Share Your <span className="gradient-text">Story</span>?
          </h2>
          <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
            Join thousands of artisans worldwide who are expanding their reach with AI-powered tools.
          </p>
          <Button 
            onClick={handleGetStarted}
            size="lg"
            className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            data-testid="button-cta-getstarted"
          >
            Start Your Journey Today
          </Button>
        </div>
      </section>

      <VideoModal
        open={!!selectedStory}
        story={selectedStory}
        onClose={() => setSelectedStory(null)}
        onWatched={(id, pct) => console.log('story_watched', { id, pct })}
      />
    </div>
  );
}
