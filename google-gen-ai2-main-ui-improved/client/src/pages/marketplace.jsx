import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

export default function Marketplace() {
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-neutral-50">
      <Navigation isAuthenticated={isAuthenticated} user={user} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-playfair font-bold text-neutral-800 mb-4">
            Discover <span className="gradient-text">Artisan Treasures</span>
          </h1>
          <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
            Explore handcrafted products from talented artisans around the world.
          </p>
        </div>

        <div className="text-center py-12">
          <p className="text-lg text-neutral-600 mb-4">
            No products available yet. Be the first to showcase your artisan work!
          </p>
          <Button onClick={() => setOpen(true)}>
            Start Selling
          </Button>
        </div>
      </main>
    </div>
  );
}
