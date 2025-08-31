import { useState } from "react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog.jsx";
import { Separator } from "@/components/ui/separator.jsx";
import { useToast } from "@/hooks/use-toast.js";
import { useAuth } from "@/hooks/useAuth.js";
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  User, 
  Loader2,
  Chrome,
  Github,
  Facebook,
  Twitter
} from "lucide-react";

export default function SignInModal({ isOpen, onClose, onSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const { toast } = useToast();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Use the auth hook for authentication
  const { signIn, signInLoading, signInWithProvider, error } = useAuth();
  
  const handleManualAuth = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validate form
      if (isSignUp) {
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
          throw new Error("All fields are required");
        }
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match");
        }
        if (formData.password.length < 6) {
          throw new Error("Password must be at least 6 characters");
        }
      }

      // Use the signIn function from useAuth hook
      await signIn({
        email: formData.email,
        password: formData.password,
        isSignUp,
        firstName: formData.firstName,
        lastName: formData.lastName
      }, {
        onSuccess: (data) => {
          toast({
            title: isSignUp ? "Account Created" : "Welcome Back",
            description: isSignUp 
              ? "Your account has been created successfully" 
              : `Welcome back, ${data?.user?.firstName || data?.user?.email || 'User'}`,
          });
          onClose();
          onSuccess?.(data?.user);
          // Removed window.location redirect to allow parent to control navigation
        },
        onError: (err) => {
          toast({
            title: "Error",
            description: err.message || "Authentication failed",
            variant: "destructive"
          });
        }
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err.message || "Authentication failed",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider) => {
    setIsLoading(true);
    try {
      await signInWithProvider(provider, {
        onSuccess: () => {
          toast({ title: `Connected with ${provider}` });
        },
        onError: (err) => {
          toast({
            title: "Error",
            description: err.message || `Failed to connect to ${provider}. Please try again.`,
            variant: "destructive",
          });
        }
      });
      // If popup succeeds, observer will set user and we can close modal
      onClose();
      onSuccess?.();
    } catch (err) {
      toast({
        title: "Error",
        description: err.message || `Failed to connect to ${provider}. Please try again.`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: ""
    });
    setIsSignUp(false);
    setShowPassword(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            {isSignUp ? "Create Account" : "Welcome Back"}
          </DialogTitle>
          <p className="text-center text-muted-foreground">
            {isSignUp 
              ? "Join ArtisanConnect to start your journey" 
              : "Sign in to your ArtisanConnect account"
            }
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* OAuth Buttons */}
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleOAuthLogin('google')}
              disabled={isLoading || signInLoading}
            >
              {isLoading || signInLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Chrome className="mr-2 h-4 w-4" />
              )}
              Continue with Google
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleOAuthLogin('github')}
              disabled={isLoading || signInLoading}
            >
              {isLoading || signInLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Github className="mr-2 h-4 w-4" />
              )}
              Continue with GitHub
            </Button>

            <Button
              variant="outline"
              className="w-full"
              disabled
              title="Coming soon"
            >
              <Facebook className="mr-2 h-4 w-4" />
              Continue with Facebook
            </Button>

            <Button
              variant="outline"
              className="w-full"
              disabled
              title="Coming soon"
            >
              <Twitter className="mr-2 h-4 w-4" />
              Continue with Twitter
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          {/* Manual Auth Form */}
          <form onSubmit={handleManualAuth} className="space-y-4">
            {isSignUp && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="firstName"
                      name="firstName"
                      type="text"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="pl-10"
                      required={isSignUp}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="lastName"
                      name="lastName"
                      type="text"
                      placeholder="Doe"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="pl-10"
                      required={isSignUp}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="pl-10 pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="pl-10"
                    required={isSignUp}
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || signInLoading}
            >
              {isLoading || signInLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isSignUp ? "Creating Account..." : "Signing In..."}
                </>
              ) : (
                isSignUp ? "Create Account" : "Sign In"
              )}
            </Button>
          </form>

          {/* Toggle between Sign In and Sign Up */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <Button
                variant="link"
                className="p-0 h-auto font-semibold"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  resetForm();
                }}
              >
                {isSignUp ? "Sign In" : "Sign Up"}
              </Button>
            </p>
            {error && (
              <p className="text-sm text-destructive mt-2" role="alert">{error}</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
