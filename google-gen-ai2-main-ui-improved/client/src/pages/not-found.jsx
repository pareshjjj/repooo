import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function NotFound() {
  const { user, isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-neutral-50">
      <Navigation isAuthenticated={isAuthenticated} user={user} />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <h1 className="text-6xl font-playfair font-bold text-neutral-800 mb-4">
          404
        </h1>
        <h2 className="text-3xl font-semibold text-neutral-700 mb-4">
          Page Not Found
        </h2>
        <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
          The page you're looking for doesn't exist. Let's get you back on track.
        </p>
        
        <div className="space-x-4">
          <Button onClick={() => window.history.back()}>
            Go Back
          </Button>
          <Button variant="outline" onClick={() => window.location.href = "/"}>
            Go Home
          </Button>
        </div>
      </main>
    </div>
  );
}
