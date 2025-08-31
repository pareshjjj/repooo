import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useDropzone } from "react-dropzone";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CloudUpload, 
  FileText, 
  Image, 
  Music, 
  Video, 
  RefreshCw, 
  ExternalLink,
  Check,
  X,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AnalysisResult {
  productType: string;
  craftingTechnique: string;
  materials: string[];
  style: string;
  suggestedTitle: string;
  description: string;
  keywords: string[];
  category: string;
  suggestedPrice: number;
  marketingAngles: string[];
  globalMarketPotential: string[];
}

interface Product {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  price: number;
  category: string;
}

export default function UploadForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [uploadMethod, setUploadMethod] = useState<"files" | "text">("files");
  const [userText, setUserText] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      setIsProcessing(true);
      setUploadProgress(20);
      
      const response = await apiRequest("POST", "/api/upload", formData);
      setUploadProgress(80);
      
      const result = await response.json();
      setUploadProgress(100);
      
      return result;
    },
    onSuccess: (data) => {
      setAnalysis(data.analysis);
      setProduct(data.product);
      queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
      toast({
        title: "Content Analyzed Successfully!",
        description: "Your AI-powered product content is ready for review.",
      });
      setIsProcessing(false);
      setUploadProgress(0);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "Failed to process upload",
        variant: "destructive",
      });
      setIsProcessing(false);
      setUploadProgress(0);
    },
  });

  const regenerateMutation = useMutation({
    mutationFn: async () => {
      if (!product?.id) throw new Error("No product to regenerate");
      const response = await apiRequest("POST", `/api/products/${product.id}/regenerate`);
      return await response.json();
    },
    onSuccess: (data) => {
      setAnalysis(data.analysis);
      setProduct(data.product);
      toast({
        title: "Content Regenerated!",
        description: "New AI-powered content has been generated.",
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

  const publishMutation = useMutation({
    mutationFn: async (platforms: string[]) => {
      if (!product?.id) throw new Error("No product to publish");
      const response = await apiRequest("POST", `/api/products/${product.id}/publish`, { platforms });
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Published Successfully!",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
    },
    onError: (error) => {
      toast({
        title: "Publishing Failed",
        description: error instanceof Error ? error.message : "Failed to publish product",
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const formData = new FormData();
    acceptedFiles.forEach(file => {
      formData.append("files", file);
    });
    formData.append("uploadMethod", "files");
    if (userText) {
      formData.append("userText", userText);
    }

    uploadMutation.mutate(formData);
  }, [userText, uploadMutation]);

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
      'audio/*': ['.mp3', '.wav', '.ogg', '.m4a'],
      'video/*': ['.mp4', '.mov', '.avi', '.webm']
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: true
  });

  const handleTextSubmit = () => {
    if (!userText.trim()) {
      toast({
        title: "No Content",
        description: "Please provide some text about your product.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("uploadMethod", "text");
    formData.append("userText", userText);
    
    uploadMutation.mutate(formData);
  };

  const handlePublish = (platforms: string[]) => {
    publishMutation.mutate(platforms);
  };

  const resetForm = () => {
    setUserText("");
    setAnalysis(null);
    setProduct(null);
    setUploadProgress(0);
    setIsProcessing(false);
  };

  return (
    <Card className="bg-white rounded-3xl shadow-xl overflow-hidden">
      <CardContent className="p-8 lg:p-12">
        {!analysis ? (
          <>
            {/* Upload Method Selection */}
            <Tabs value={uploadMethod} onValueChange={(value) => setUploadMethod(value as "files" | "text")} className="mb-8">
              <TabsList className="grid w-full grid-cols-2 bg-neutral-100 p-1 rounded-xl">
                <TabsTrigger 
                  value="files" 
                  className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-primary-500 data-[state=active]:shadow-sm"
                  data-testid="tab-upload-files"
                >
                  <CloudUpload className="w-4 h-4 mr-2" />
                  Upload Files
                </TabsTrigger>
                <TabsTrigger 
                  value="text" 
                  className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-primary-500 data-[state=active]:shadow-sm"
                  data-testid="tab-upload-text"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Text Input
                </TabsTrigger>
              </TabsList>

              <TabsContent value="files" className="mt-8">
                {/* Drag & Drop Upload Area */}
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer ${
                    isDragActive 
                      ? "border-primary-500 bg-primary-50" 
                      : "border-primary-300 hover:border-primary-500 hover:bg-primary-50/30"
                  }`}
                  data-testid="dropzone-upload"
                >
                  <input {...getInputProps()} />
                  <div className="max-w-md mx-auto">
                    <motion.div
                      animate={{ y: isDragActive ? -10 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <CloudUpload className="w-16 h-16 text-primary-400 mx-auto mb-4" />
                    </motion.div>
                    <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                      {isDragActive ? "Drop your files here" : "Drop your files here"}
                    </h3>
                    <p className="text-neutral-600 mb-4">or click to browse</p>
                    <Button 
                      type="button"
                      className="bg-primary-500 hover:bg-primary-600 text-white"
                      data-testid="button-choose-files"
                    >
                      Choose Files
                    </Button>
                    <p className="text-sm text-neutral-500 mt-4">
                      Support: Images (JPG, PNG), Audio (MP3, WAV), Video (MP4) • Max 50MB each
                    </p>
                  </div>
                </div>

                {/* Accepted Files Display */}
                <AnimatePresence>
                  {acceptedFiles.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-6"
                    >
                      <h4 className="font-medium text-neutral-800 mb-3">Selected Files:</h4>
                      <div className="space-y-2">
                        {acceptedFiles.map((file, index) => (
                          <div key={index} className="flex items-center space-x-3 p-3 bg-neutral-50 rounded-lg">
                            {file.type.startsWith('image/') && <Image className="w-5 h-5 text-blue-500" />}
                            {file.type.startsWith('audio/') && <Music className="w-5 h-5 text-green-500" />}
                            {file.type.startsWith('video/') && <Video className="w-5 h-5 text-purple-500" />}
                            <span className="text-sm text-neutral-700 flex-1">{file.name}</span>
                            <span className="text-xs text-neutral-500">{(file.size / 1024 / 1024).toFixed(1)}MB</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Optional Text Description for Files */}
                <div className="mt-6">
                  <Label htmlFor="additional-text" className="text-sm font-medium text-neutral-700">
                    Additional Description (Optional)
                  </Label>
                  <Textarea
                    id="additional-text"
                    placeholder="Add any additional details about your craft, materials used, inspiration, etc."
                    value={userText}
                    onChange={(e) => setUserText(e.target.value)}
                    className="mt-2 min-h-[100px]"
                    data-testid="textarea-additional-description"
                  />
                </div>
              </TabsContent>

              <TabsContent value="text" className="mt-8">
                <div className="space-y-4">
                  <Label htmlFor="product-text" className="text-lg font-medium text-neutral-800">
                    Describe Your Product
                  </Label>
                  <Textarea
                    id="product-text"
                    placeholder="Tell us about your handmade product. Describe what it is, how you made it, what materials you used, the inspiration behind it, and any special techniques or stories. The more details you provide, the better our AI can help create compelling product content."
                    value={userText}
                    onChange={(e) => setUserText(e.target.value)}
                    className="min-h-[200px] text-base"
                    data-testid="textarea-product-description"
                  />
                  <Button
                    onClick={handleTextSubmit}
                    disabled={!userText.trim() || uploadMutation.isPending}
                    className="w-full bg-primary-500 hover:bg-primary-600 text-white py-3"
                    data-testid="button-analyze-text"
                  >
                    {uploadMutation.isPending ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Analyzing...
                      </div>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Analyze with AI
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            {/* Upload Progress */}
            <AnimatePresence>
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-neutral-50 rounded-xl p-6"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-neutral-700">Analyzing your content...</span>
                    <span className="text-sm text-neutral-500">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-xs text-neutral-500 mt-2">
                    Our AI is understanding your craft and generating professional content
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          /* AI Generation Results */
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-playfair font-bold text-neutral-800">
                AI-Generated Content
              </h2>
              <Button
                onClick={resetForm}
                variant="outline"
                size="sm"
                data-testid="button-start-over"
              >
                Start Over
              </Button>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* AI Generated Content Panel */}
              <Card className="bg-gradient-to-br from-primary-50 to-accent-300/10">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-neutral-800 flex items-center">
                      <Sparkles className="w-5 h-5 text-primary-500 mr-2" />
                      Generated Content
                    </h3>
                    <Button
                      onClick={() => regenerateMutation.mutate()}
                      disabled={regenerateMutation.isPending}
                      variant="outline"
                      size="sm"
                      data-testid="button-regenerate-content"
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
                      Regenerate
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-neutral-700">Product Title</Label>
                      <div className="bg-white rounded-lg p-3 border border-neutral-200 mt-1">
                        <span className="text-neutral-800" data-testid="text-generated-title">
                          {analysis.suggestedTitle}
                        </span>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-neutral-700">Description</Label>
                      <div className="bg-white rounded-lg p-3 border border-neutral-200 mt-1 max-h-32 overflow-y-auto">
                        <p className="text-neutral-800 text-sm" data-testid="text-generated-description">
                          {analysis.description}
                        </p>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-neutral-700">Keywords & Category</Label>
                      <div className="bg-white rounded-lg p-3 border border-neutral-200 mt-1">
                        <div className="flex flex-wrap gap-2 mb-2">
                          {analysis.keywords.map((keyword, index) => (
                            <Badge key={index} variant="secondary" className="bg-primary-100 text-primary-700">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                        <Badge variant="outline" className="text-accent-600 border-accent-300">
                          {analysis.category}
                        </Badge>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-neutral-700">Suggested Price</Label>
                      <div className="bg-white rounded-lg p-3 border border-neutral-200 mt-1">
                        <span className="text-2xl font-bold text-primary-500" data-testid="text-generated-price">
                          ${analysis.suggestedPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {analysis.materials.length > 0 && (
                      <div>
                        <Label className="text-sm font-medium text-neutral-700">Materials & Technique</Label>
                        <div className="bg-white rounded-lg p-3 border border-neutral-200 mt-1">
                          <p className="text-sm text-neutral-700 mb-2">
                            <strong>Materials:</strong> {analysis.materials.join(", ")}
                          </p>
                          <p className="text-sm text-neutral-700">
                            <strong>Technique:</strong> {analysis.craftingTechnique}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Preview & Publishing Panel */}
              <Card className="bg-gradient-to-br from-secondary-50 to-neutral-50">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-neutral-800 mb-6 flex items-center">
                    <ExternalLink className="w-5 h-5 text-secondary-500 mr-2" />
                    Marketplace Preview
                  </h3>

                  {/* Product Preview Card */}
                  <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
                    <div className="w-full h-48 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-lg mb-4 flex items-center justify-center">
                      <div className="text-neutral-400 text-center">
                        <Image className="w-12 h-12 mx-auto mb-2" />
                        <p className="text-sm">Product Image</p>
                        <p className="text-xs">Upload photos for preview</p>
                      </div>
                    </div>

                    <h4 className="font-semibold text-neutral-800 mb-2" data-testid="text-preview-title">
                      {analysis.suggestedTitle}
                    </h4>
                    <p className="text-sm text-neutral-600 mb-3">by Your Artisan Studio</p>
                    <p className="text-xl font-bold text-primary-500" data-testid="text-preview-price">
                      ${analysis.suggestedPrice.toFixed(2)}
                    </p>
                  </div>

                  {/* Publishing Options */}
                  <div className="space-y-3">
                    <Button
                      onClick={() => handlePublish(['amazon'])}
                      disabled={publishMutation.isPending}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg font-medium transition-colors duration-200"
                      data-testid="button-publish-amazon"
                    >
                      {publishMutation.isPending ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <ExternalLink className="w-4 h-4 mr-2" />
                      )}
                      Publish to Amazon
                    </Button>

                    <Button
                      onClick={() => handlePublish(['shopify'])}
                      disabled={publishMutation.isPending}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition-colors duration-200"
                      data-testid="button-publish-shopify"
                    >
                      {publishMutation.isPending ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <ExternalLink className="w-4 h-4 mr-2" />
                      )}
                      Publish to Shopify
                    </Button>

                    <Button
                      onClick={() => handlePublish(['marketplace'])}
                      disabled={publishMutation.isPending}
                      variant="outline"
                      className="w-full border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-white py-2 rounded-lg font-medium transition-all duration-200"
                      data-testid="button-publish-marketplace"
                    >
                      {publishMutation.isPending ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                      ) : (
                        <Check className="w-4 h-4 mr-2" />
                      )}
                      Add to Our Marketplace
                    </Button>
                  </div>

                  {/* Marketing Insights */}
                  {analysis.marketingAngles.length > 0 && (
                    <div className="mt-6 p-4 bg-accent-50 rounded-lg">
                      <h4 className="font-medium text-neutral-800 mb-2">Marketing Insights</h4>
                      <ul className="text-sm text-neutral-600 space-y-1">
                        {analysis.marketingAngles.map((angle, index) => (
                          <li key={index} className="flex items-start">
                            <span className="w-1.5 h-1.5 bg-accent-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            {angle}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
