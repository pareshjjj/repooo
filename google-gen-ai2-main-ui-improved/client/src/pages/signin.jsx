import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import SignInModal from "../components/auth/SignInModal.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function SignIn() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(true);

  // If already authenticated and user hits /signin, send them to upload
  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/upload");
    }
  }, [isAuthenticated, setLocation]);

  const handleClose = () => {
    setOpen(false);
    // Return to home if user closes the dialog without signing in
    setLocation("/");
  };

  const handleSuccess = () => {
    // After successful sign-in or sign-up, take user to Upload page per requirements
    setOpen(false);
    setLocation("/upload");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <SignInModal isOpen={open} onClose={handleClose} onSuccess={handleSuccess} />
    </div>
  );
}