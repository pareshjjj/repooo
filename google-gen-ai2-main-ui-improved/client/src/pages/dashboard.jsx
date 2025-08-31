import { useState } from 'react';
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function Dashboard() {
  const { user, isAuthenticated, signOut } = useAuth();
  
  const handleLogout = () => {
    signOut();
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navigation 
        isAuthenticated={isAuthenticated}
        user={user}
        onLogout={handleLogout}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-playfair font-bold text-neutral-800 mb-4">
            Welcome to Your <span className="gradient-text">Artisan Dashboard</span>
          </h1>
          <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
            Manage your products, analyze performance, and grow your artisan business with AI-powered insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-neutral-200">
            <h3 className="text-xl font-semibold text-neutral-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Button className="w-full" onClick={() => window.location.href = "/upload"}>
                Upload New Product
              </Button>
              <Button variant="outline" className="w-full" onClick={() => window.location.href = "/marketplace"}>
                View Marketplace
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-neutral-200">
            <h3 className="text-xl font-semibold text-neutral-800 mb-4">Your Stats</h3>
            <div className="space-y-3 text-center">
              <div>
                <div className="text-3xl font-bold text-primary-600">0</div>
                <div className="text-sm text-neutral-600">Products</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-accent-600">0</div>
                <div className="text-sm text-neutral-600">Published</div>
              </div>
            </div>
          </div>

          {/* AI Assistant */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-neutral-200">
            <h3 className="text-xl font-semibold text-neutral-800 mb-4">AI Assistant</h3>
            <p className="text-sm text-neutral-600 mb-4">
              Get help with product descriptions, pricing, and marketing strategies.
            </p>
            <Button variant="outline" className="w-full">
              Ask AI Assistant
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}