import Navigation from "@/components/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function About() {
  const { user, isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-neutral-50">
      <Navigation isAuthenticated={isAuthenticated} user={user} />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-playfair font-bold text-neutral-800 mb-4">
            About <span className="gradient-text">ArtEnsemble</span>
          </h1>
          <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
            Empowering artisans to share their stories and grow their businesses with AI-powered tools.
          </p>
        </div>

        <div className="bg-white rounded-xl p-8 shadow-lg border border-neutral-200">
          <p className="text-lg text-neutral-700 leading-relaxed">
            ArtEnsemble is a platform dedicated to helping artisans showcase their unique handcrafted products 
            and reach customers worldwide. Our AI-powered tools help you create compelling product descriptions, 
            optimize pricing, and develop effective marketing strategies.
          </p>
        </div>
      </main>
    </div>
  );
}
