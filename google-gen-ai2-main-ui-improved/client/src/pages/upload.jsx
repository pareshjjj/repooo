import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { useState, useCallback, useMemo, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useDropzone } from "react-dropzone";
import { CloudUpload, CheckCircle2, Tag, DollarSign, Image as ImageIcon } from "lucide-react";
import { FaImage } from 'react-icons/fa';

export default function Upload() {
  const { user, isAuthenticated } = useAuth();
  const [userText, setUserText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [product, setProduct] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Helper: ensure server session (auto-login demo user in dev)
  const ensureServerSession = async () => {
    try {
      console.log('Checking if already authenticated on server...');
      // Are we already authenticated on the server?
      const me = await fetch("/api/auth/user", { credentials: "include" });
      console.log('Initial auth check status:', me.status);
      
      if (me.ok) {
        console.log('Already authenticated!');
        return true;
      }

      console.log('Not authenticated, attempting demo login...');
      // Attempt demo login to establish a session cookie
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: "demo@artisanconnect.com", password: "demo123" }),
      });

      console.log('Login response status:', loginRes.status);
      
      if (!loginRes.ok) {
        const errorText = await loginRes.text();
        console.error('Login failed:', errorText);
        return false;
      }
      
      // Wait a moment for the cookie to be properly set
      console.log('Login successful, waiting for cookie to be set...');
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Verify the session was established
      console.log('Verifying session was established...');
      const me2 = await fetch("/api/auth/user", { credentials: "include" });
      console.log('Verification status:', me2.status);
      
      return me2.ok;
    } catch (error) {
      console.error("Session establishment error:", error);
      return false;
    }
  };

  // Log when showResults changes
  useEffect(() => {
    console.log('showResults state changed to:', showResults);
    if (showResults) {
      console.log('Results should now be visible');
    }
  }, [showResults]);

  // Proactively establish a session so the first upload attempt succeeds
  useEffect(() => {
    const establishSession = async () => {
      try {
        const sessionEstablished = await ensureServerSession();
        console.log('Initial session establishment:', sessionEstablished ? 'success' : 'failed');
        
        // If session failed to establish on first try, attempt one more time
        if (!sessionEstablished) {
          console.log('Retrying session establishment...');
          const retryResult = await ensureServerSession();
          console.log('Retry session establishment:', retryResult ? 'success' : 'failed');
        }
      } catch (error) {
        console.error('Error during initial session establishment:', error);
      }
    };
    
    establishSession();
  }, []);

  const onDrop = useCallback((acceptedFiles) => {
    if (!acceptedFiles?.length) return;
    console.log('Files dropped:', acceptedFiles);
    setFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const previews = useMemo(() => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })), [files]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: false,  // Allow clicking anywhere in the dropzone to open file dialog
    noKeyboard: true,
    multiple: true,
    accept: {
      "image/*": [".jpg", ".jpeg", ".png", ".gif", ".webp"],
    },
    maxSize: 50 * 1024 * 1024,
  });

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Derived state from analysis
  const title = analysis?.title || "Handcrafted Blue Glazed Ceramic Bowl - Artisan Kitchen Decor";
  const description = analysis?.description || 
    "This beautiful handcrafted ceramic bowl features a stunning blue glaze that catches the light beautifully. Perfect for serving salads, fruits, or as a decorative centerpiece. Each piece is unique, showcasing the artisan's skill and attention to detail.";
  const price = analysis?.price || 45.00;
  const tags = analysis?.keywords || ["handmade", "ceramic", "kitchen", "blue glaze", "artisan", "home decor"];

  // Handle Generate button click
  const handleGenerate = async () => {
    try {
      setIsLoading(true);
      console.log('Generate button clicked, userText:', userText);
      
      // Check if we have a session established first
      console.log('Checking session before upload request...');
      const sessionEstablished = await ensureServerSession();
      console.log('Session check result:', sessionEstablished ? 'session established' : 'no session');
      
      if (!sessionEstablished) {
        console.log('No session established, attempting to establish one before proceeding...');
        const retrySession = await ensureServerSession();
        if (!retrySession) {
          console.error('Failed to establish session after retry');
          setIsLoading(false);
          return;
        }
      }

      const formData = new FormData();
      
      // Add text if provided
      if (userText) {
        formData.append("text", userText);
        // Also add userText parameter which is what the server expects
        formData.append("userText", userText);
        // Add uploadMethod parameter for text-based uploads
        formData.append("uploadMethod", "text");
        console.log('Added text to formData:', userText);
      } else {
        console.log('No text provided');
      }
      
      // Add files if provided
      if (files.length > 0) {
        files.forEach((file) => {
          formData.append("files", file);
        });
        // Set uploadMethod to files when files are provided
        formData.append("uploadMethod", "files");
        console.log('Added', files.length, 'files to formData');
      } else {
        // Set uploadMethod to text when no files are provided
        formData.append("uploadMethod", "text");
        console.log('No files provided, using text upload method');
      }

      // Make the API request
      console.log('Making API request to /api/upload...');
      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      console.log('API response status:', response.status);

      // If we get a 401, try to re-establish the session and retry once
      if (response.status === 401) {
        console.log('Received 401 unauthorized, attempting to re-establish session...');
        const sessionReestablished = await ensureServerSession();
        
        if (sessionReestablished) {
          console.log('Session re-established, retrying upload after short delay...');
          // Add a small delay to ensure cookie is properly set
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Retry the request
          const retryResponse = await fetch("/api/upload", {
            method: "POST",
            credentials: "include",
            body: formData,
          });
          
          if (retryResponse.ok) {
            const data = await retryResponse.json();
            setAnalysis(data.analysis);
            setProduct(data.product);
            setShowResults(true);
            console.log('Results set to show after retry:', true);
            console.log('Analysis data received after retry:', data.analysis);
            console.log('Product data received after retry:', data.product);
          } else {
            console.error('Retry failed with status:', retryResponse.status);
            const errorText = await retryResponse.text();
            console.error('Error text:', errorText);
          }
        } else {
          console.error('Failed to re-establish session');
        }
      } else if (response.ok) {
        const data = await response.json();
        console.log('API response data:', data);
        console.log('API response data type:', typeof data);
        console.log('API response has analysis:', !!data.analysis);
        console.log('API response has product:', !!data.product);
        
        setAnalysis(data.analysis);
        setProduct(data.product);
        setShowResults(true);
        console.log('showResults set to true after successful API response');
        console.log('Analysis data received:', data.analysis);
        console.log('Product data received:', data.product);
        
        // Force update after a short delay to ensure state changes are applied
        setTimeout(() => {
          console.log('Checking showResults after timeout:', showResults);
          // Force a re-render by updating a state
          setIsLoading(false);
          // Force showResults again to ensure visibility
          setShowResults(true);
        }, 100);
      } else {
        console.error('Upload failed with status:', response.status);
        const errorText = await response.text();
        console.error('Error text:', errorText);
      }
    } catch (error) {
      console.error("Error during upload:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!product?.id) return;
    
    try {
      setIsPublishing(true);
      
      const response = await fetch(`/api/products/${product.id}/publish`, {
        method: "POST",
        credentials: "include",
      });
      
      if (response.ok) {
        // Redirect to the product page or marketplace
        window.location.href = "/marketplace";
      } else {
        console.error("Failed to publish product");
      }
    } catch (error) {
      console.error("Error publishing product:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <Navigation isAuthenticated={isAuthenticated} user={user} />
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-center">Transform Your Craft</h1>
          <p className="text-center text-neutral-600 mt-2">Upload your product, describe your vision, and let AI generate professional descriptions and pricing for your marketplace listing.</p>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-8 w-full">
          {/* LEFT: Input Form */}
          <div className="space-y-6 lg:w-1/2 flex-shrink-0">
            {/* Upload Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
              <h2 className="text-lg font-semibold text-neutral-800 mb-4 flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mr-2 text-purple-500"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Upload Your Product
              </h2>

              <div
                {...getRootProps()}
                className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors border-neutral-300 hover:border-primary-400 hover:bg-primary-50"
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="p-2 bg-neutral-100 rounded-full">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-neutral-500"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-neutral-600 font-medium text-sm">Drag & drop your images here</p>
                    <p className="text-neutral-400 text-xs">or click to browse files</p>
                  </div>
                  <button
                    type="button"
                    onClick={open}
                    className="mt-2 px-4 py-1.5 bg-purple-500 text-white text-sm rounded-md hover:bg-purple-600 transition-colors"
                  >
                    Choose Files
                  </button>
                </div>
              </div>
              
              {/* Selected Files Preview */}
              {files.length > 0 && (
                <div className="mt-4 border border-neutral-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-neutral-800 mb-2">Selected Files:</h3>
                  <div className="space-y-2">
                    {files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-neutral-50 p-2 rounded">
                        <div className="flex items-center">
                          <ImageIcon className="h-4 w-4 text-blue-500 mr-2" />
                          <span className="text-sm text-neutral-700">{file.name}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-xs text-neutral-500 mr-2">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                          <button 
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700 text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Description Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
              <h2 className="text-lg font-semibold text-neutral-800 mb-4 flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mr-2 text-blue-500"
                >
                  <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                </svg>
                Describe Your Product
              </h2>
              <textarea
                value={userText}
                onChange={(e) => setUserText(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                placeholder="Tell us about your product... e.g., 'A handmade ceramic bowl with blue glaze, perfect for serving salads or decorative use'"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-3 py-1 rounded-full text-xs bg-neutral-100 text-neutral-700">Handmade</span>
                <span className="px-3 py-1 rounded-full text-xs bg-neutral-100 text-neutral-700">Ceramic</span>
                <span className="px-3 py-1 rounded-full text-xs bg-neutral-100 text-neutral-700">Kitchen</span>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              type="button"
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:opacity-90 text-white py-2.5 text-base font-semibold rounded-lg transition-all duration-300 hover:shadow-lg flex items-center justify-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mr-2"
              >
                <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              </svg>
              {isLoading ? "Generating..." : "Generate AI Listing"}
            </Button>
          </div>

          {/* RIGHT: Results Dashboard - Always render but with different content based on showResults */}
          <div className="space-y-4 lg:w-1/2 flex-shrink-0">
            {showResults ? (
              <>
                {/* Title */}
                <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral-200">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-neutral-800 flex items-center text-sm">
                      <span className="mr-2 text-green-600 font-bold">H</span>
                      AI Title Suggestion
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-sm text-neutral-800">{title}</p>
                </div>

                {/* Description */}
                <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral-200">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-neutral-800 flex items-center text-sm">
                      <span className="mr-2 text-blue-600 font-bold">=</span>
                      AI Description
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-sm text-neutral-700">{description}</p>
                </div>

                {/* Enhanced Images */}
                <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-neutral-800 flex items-center text-sm">
                      <span className="mr-2 text-purple-600 font-bold">🖼️</span>
                      Enhanced Images
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs text-neutral-600 mb-1">Original</div>
                      <div className="aspect-square bg-neutral-100 rounded-md overflow-hidden">
                        {previews[0]?.url ? (
                          <img src={previews[0].url} alt="original" className="h-full w-full object-cover" />
                        ) : (
                          <img src="/images/bowl-original.jpg" alt="original" className="h-full w-full object-cover" />
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-neutral-600 mb-1 text-right">Enhanced</div>
                      <div className="aspect-square bg-neutral-100 rounded-md overflow-hidden border border-green-400">
                        {previews[0]?.url ? (
                          <img src={previews[0].url} alt="enhanced" className="h-full w-full object-cover" />
                        ) : (
                          <img src="/images/bowl-enhanced.jpg" alt="enhanced" className="h-full w-full object-cover" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Suggested Pricing */}
                <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral-200">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-neutral-800 flex items-center text-sm">
                      <span className="mr-2 text-amber-500 font-bold">$</span>
                      Suggested Pricing
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="flex items-end justify-between">
                    <p className="text-2xl font-bold text-neutral-800">${price.toFixed(2)}</p>
                    <p className="text-xs text-neutral-500">Based on similar handmade ceramics</p>
                  </div>
                </div>

                {/* Suggested Tags */}
                <div className="bg-white rounded-xl p-5 shadow-sm border border-neutral-200">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-neutral-800 flex items-center text-sm">
                      <span className="mr-2 text-blue-500 font-bold">🏷️</span>
                      Suggested Tags
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((t, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-full text-xs bg-neutral-100 text-neutral-700">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Publish Button */}
                <Button
                  type="button"
                  onClick={handlePublish}
                  disabled={isPublishing || !product?.id}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 text-base font-semibold rounded-lg flex items-center justify-center mt-4"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-2"
                  >
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07L9.5 11.02V12h.48L2.92 19.08a1.5 1.5 0 0 0 2.12 2.12z" />
                  </svg>
                  {isPublishing ? "Publishing..." : "Publish to Marketplace"}
                </Button>
              </>
            ) : (
              /* Placeholder content when showResults is false */
              <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200 h-full flex flex-col items-center justify-center text-center">
                <div className="text-gray-400 mb-4 text-6xl">
                   <FaImage className="h-16 w-16 mx-auto" />
                 </div>
                <h3 className="text-xl font-medium text-gray-700 mb-2">AI Generated Listing Preview</h3>
                <p className="text-gray-500 mb-4">Upload an image and click "Generate AI Listing" to see your product details here</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
