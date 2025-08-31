import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface HeroSectionProps {
  onGetStarted: () => void;
}

export default function HeroSection({ onGetStarted }: HeroSectionProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const images = [
    {
      url: "https://images.pexels.com/photos/6243366/pexels-photo-6243366.jpeg",
      alt: "Artisan working on handmade pottery"
    },
    {
      url: "https://images.pexels.com/photos/29149747/pexels-photo-29149747.jpeg",
      alt: "Traditional artisan crafting"
    },
    {
      url: "https://images.pexels.com/photos/3760983/pexels-photo-3760983.jpeg",
      alt: "Artisan creating handmade work"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 4000); // Changed to 4 seconds

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative bg-gradient-to-br from-primary-50 to-accent-300/20 overflow-hidden">
      <div className="absolute inset-0 bg-white/40"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl lg:text-6xl font-playfair font-bold text-neutral-800 leading-tight mb-6">
              Empower Your <span className="gradient-text">Craft</span>,<br />
              Expand Your <span className="gradient-text">Reach</span>
            </h1>
            <p className="text-xl text-neutral-600 mb-8 leading-relaxed">
              ArtEnsemble helps local creators share their stories and reach global markets through AI-powered tools that transform your craft into compelling digital content.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={onGetStarted}
                size="lg"
                className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                data-testid="button-hero-start"
              >
                Start Your Journey
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-white px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300"
                data-testid="button-hero-demo"
              >
                Watch Demo
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative overflow-hidden"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImageIndex}
                src={images[currentImageIndex].url}
                alt={images[currentImageIndex].alt}
                className="rounded-2xl shadow-2xl w-full h-[400px] object-cover"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              />
            </AnimatePresence>
            <Card className="absolute -bottom-6 -left-6 shadow-lg bg-white/90 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <motion.div
                    className="w-3 h-3 bg-green-500 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span className="text-sm font-medium text-neutral-800 drop-shadow-sm" data-testid="text-connected-count">
                    1,247 artisans connected
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
