import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { 
  MoreVertical, 
  ExternalLink, 
  RefreshCw, 
  Trash2, 
  Eye,
  Image as ImageIcon,
  Calendar,
  DollarSign,
  Tag
} from "lucide-react";
import { motion } from "framer-motion";

interface Product {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  price: number; // in cents
  category: string;
  imageUrls?: string[];
  published: boolean;
  publishedTo?: string[];
  createdAt: string;
  userId?: string;
}

interface ProductCardProps {
  product: Product;
  showActions?: boolean;
}

export default function ProductCard({ product, showActions = false }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isExpanded, setIsExpanded] = useState(false);

  const regenerateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/products/${product.id}/regenerate`);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
      toast({
        title: "Content Regenerated",
        description: "Product content has been updated with fresh AI-generated content.",
      });
    },
    onError: (error) => {
      toast({
        title: "Regeneration Failed",
        description: error instanceof Error ? error.message : "Failed to regenerate content",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/products/${product.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product Deleted",
        description: "Product has been removed from your collection.",
      });
    },
    onError: (error) => {
      toast({
        title: "Deletion Failed",
        description: error instanceof Error ? error.message : "Failed to delete product",
        variant: "destructive",
      });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async (platforms: string[]) => {
      const response = await apiRequest("POST", `/api/products/${product.id}/publish`, { platforms });
      return await response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
      toast({
        title: "Published Successfully",
        description: data.message,
      });
    },
    onError: (error) => {
      toast({
        title: "Publishing Failed",
        description: error instanceof Error ? error.message : "Failed to publish product",
        variant: "destructive",
      });
    },
  });

  const priceInDollars = product.price / 100;
  const formattedDate = new Date(product.createdAt).toLocaleDateString();
  const hasImage = product.imageUrls && product.imageUrls.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden group h-full flex flex-col">
        {/* Product Image */}
        <div className="relative h-48 bg-gradient-to-br from-neutral-100 to-neutral-200 overflow-hidden">
          {hasImage ? (
            <img
              src={product.imageUrls![0]}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              data-testid={`img-product-${product.id}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-neutral-400 text-center">
                <ImageIcon className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm">No Image</p>
              </div>
            </div>
          )}
          
          {/* Status Badge */}
          <div className="absolute top-3 left-3">
            {product.published ? (
              <Badge className="bg-green-100 text-green-700 border-green-200">
                Published
              </Badge>
            ) : (
              <Badge variant="secondary">
                Draft
              </Badge>
            )}
          </div>

          {/* Actions Menu (Owner only) */}
          {showActions && (
            <div className="absolute top-3 right-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="bg-white/80 backdrop-blur-sm hover:bg-white/90"
                    data-testid={`button-actions-${product.id}`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem 
                    onClick={() => setIsExpanded(!isExpanded)}
                    data-testid={`button-view-details-${product.id}`}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => regenerateMutation.mutate()}
                    disabled={regenerateMutation.isPending}
                    data-testid={`button-regenerate-${product.id}`}
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
                    Regenerate Content
                  </DropdownMenuItem>
                  {!product.published && (
                    <DropdownMenuItem 
                      onClick={() => publishMutation.mutate(['marketplace'])}
                      disabled={publishMutation.isPending}
                      data-testid={`button-publish-${product.id}`}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Publish
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem 
                    onClick={() => deleteMutation.mutate()}
                    disabled={deleteMutation.isPending}
                    className="text-red-600 focus:text-red-600"
                    data-testid={`button-delete-${product.id}`}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        {/* Product Info */}
        <CardContent className="p-6 flex-1 flex flex-col">
          <div className="flex-1">
            <h3 className="font-semibold text-neutral-800 mb-2 line-clamp-2" data-testid={`text-title-${product.id}`}>
              {product.title}
            </h3>
            
            {!showActions && (
              <p className="text-sm text-neutral-600 mb-3">by Artisan Creator</p>
            )}
            
            <p className="text-sm text-neutral-600 mb-4 line-clamp-2" data-testid={`text-description-${product.id}`}>
              {product.description}
            </p>

            {/* Category and Keywords */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-3 h-3 text-neutral-500" />
                <Badge variant="outline" className="text-xs">
                  {product.category}
                </Badge>
              </div>
              
              {product.keywords && product.keywords.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {product.keywords.slice(0, 3).map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                  {product.keywords.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{product.keywords.length - 3} more
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Expanded Details */}
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="border-t border-neutral-200 pt-4 mt-4"
              >
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-neutral-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    Created: {formattedDate}
                  </div>
                  
                  {product.publishedTo && product.publishedTo.length > 0 && (
                    <div className="flex items-center text-neutral-600">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Published to: {product.publishedTo.join(", ")}
                    </div>
                  )}
                  
                  {product.keywords && (
                    <div>
                      <p className="font-medium text-neutral-700 mb-1">All Keywords:</p>
                      <div className="flex flex-wrap gap-1">
                        {product.keywords.map((keyword, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Price and Action */}
          <div className="flex items-center justify-between pt-4 border-t border-neutral-200 mt-auto">
            <div className="flex items-center">
              <DollarSign className="w-4 h-4 text-primary-500 mr-1" />
              <span className="text-xl font-bold text-primary-500" data-testid={`text-price-${product.id}`}>
                ${priceInDollars.toFixed(2)}
              </span>
            </div>
            
            {!showActions ? (
              <Button 
                size="sm"
                className="bg-primary-500 hover:bg-primary-600 text-white"
                data-testid={`button-view-product-${product.id}`}
              >
                View Details
              </Button>
            ) : (
              <div className="flex items-center space-x-2">
                {!product.published && (
                  <Button
                    size="sm"
                    onClick={() => publishMutation.mutate(['marketplace'])}
                    disabled={publishMutation.isPending}
                    className="bg-primary-500 hover:bg-primary-600 text-white"
                    data-testid={`button-quick-publish-${product.id}`}
                  >
                    {publishMutation.isPending ? (
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    ) : (
                      "Publish"
                    )}
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
