import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Upload, Wand2, Globe } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function FeaturesSection() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Upload,
      title: "Smart Upload System",
      description:
        "Upload images, audio, or text. Our AI analyzes your content to understand your craft and generate compelling product stories.",
      bgColor: "bg-primary-100",
      iconColor: "text-primary-500",
      hoverBg: "group-hover:bg-primary-500",
    },
    {
      icon: Wand2,
      title: "AI Content Generation",
      description:
        "Automatically generate professional titles, descriptions, and marketing content that showcases your work's unique value.",
      bgColor: "bg-accent-300/20",
      iconColor: "text-accent-500",
      hoverBg: "group-hover:bg-accent-500",
    },
    {
      icon: Globe,
      title: "Global Marketplace",
      description:
        "Publish directly to Amazon, Shopify, or our curated marketplace with one click. Reach customers worldwide effortlessly.",
      bgColor: "bg-secondary-100",
      iconColor: "text-secondary-500",
      hoverBg: "group-hover:bg-secondary-500",
    },
  ];

  const handleFeatureClick = (index: number) => {
    // Index 0 and 1: Upload flow (auth-gated)
    if (index === 0 || index === 1) {
      setLocation(isAuthenticated ? "/upload" : "/signin");
      return;
    }
    // Index 2: Marketplace (always public)
    setLocation("/marketplace");
  };

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-playfair font-bold text-neutral-800 mb-4">
            Transform Your Craft with <span className="gradient-text">AI Power</span>
          </h2>
          <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
            Our intelligent platform takes your raw content and transforms it into professional, market-ready presentations that capture your unique story.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Card
                className="bg-neutral-50 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group h-full cursor-pointer"
                data-testid={`card-feature-${index}`}
                role="button"
                tabIndex={0}
                onClick={() => handleFeatureClick(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleFeatureClick(index);
                  }
                }}
              >
                <CardContent className="p-8">
                  <div
                    className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mb-6 ${feature.hoverBg} transition-colors duration-300`}
                  >
                    <feature.icon
                      className={`w-8 h-8 ${feature.iconColor} group-hover:text-white transition-colors duration-300`}
                    />
                  </div>
                  <h3 className="text-xl font-semibold text-neutral-800 mb-4">{feature.title}</h3>
                  <p className="text-neutral-600">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
