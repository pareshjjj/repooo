import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button.jsx";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet.jsx";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar.jsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu.jsx";
import { Menu, User, LogOut, Upload, Home, Store, Info, Mail } from "lucide-react";
import SignInModal from "./auth/SignInModal.jsx";
import { useAuth } from "@/hooks/useAuth.js";

export default function Navigation({ 
  isAuthenticated, 
  user, 
  onSignIn, 
  onSignOut, 
  onGetStarted 
}) {
  const { signOut: authSignOut } = useAuth();
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);

  const navigationItems = isAuthenticated ? [
    { href: "/", label: "Home", icon: Home }, // always public general dashboard
    { href: "/upload", label: "Upload", icon: Upload },
    { href: "/marketplace", label: "Marketplace", icon: Store },
    { href: "/about", label: "About", icon: Info },
    { href: "/contact", label: "Contact", icon: Mail },
  ] : [
    { href: "/", label: "Home", icon: Home },
    { href: "/marketplace", label: "Marketplace", icon: Store },
    { href: "/about", label: "About", icon: Info },
    { href: "/contact", label: "Contact", icon: Mail },
  ];

  const isActive = (href) => {
    return location === href || (href !== "/" && location.startsWith(href));
  };

  return (
    <nav className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/">
              <h1 className="text-2xl font-playfair font-bold gradient-text cursor-pointer" data-testid="link-logo">
                ArtEnsemble
              </h1>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="flex items-baseline space-x-4">
              {navigationItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <span
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 cursor-pointer ${
                      isActive(item.href)
                        ? "text-primary-500 bg-primary-50"
                        : "text-neutral-600 hover:text-primary-500"
                    }`}
                    data-testid={`link-nav-${item.label.toLowerCase()}`}
                  >
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:block">
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="button-user-menu">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user?.profileImageUrl} alt={user?.firstName || "User"} />
                      <AvatarFallback>
                        {user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuItem className="font-medium">
                    <User className="mr-2 h-4 w-4" />
                    {user?.firstName || user?.email || "User"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation('/dashboard')} data-testid="button-dropdown-profile">
                    <User className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => (onSignOut ? onSignOut() : authSignOut())} data-testid="button-dropdown-signout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center space-x-4">
                <Button 
                  variant="ghost" 
                  onClick={() => setLocation('/signin')}
                  className="text-neutral-600 hover:text-primary-500"
                  data-testid="button-signin"
                >
                  Sign In
                </Button>
                <Button 
                  onClick={() => setLocation('/signin')}
                  className="bg-primary-500 hover:bg-primary-600 text-white"
                  data-testid="button-getstarted"
                >
                  Get Started
                </Button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
                  <Menu className="h-6 w-6 text-neutral-600" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-4 mt-8">
                  {/* Logo in mobile menu */}
                  <div className="pb-4 border-b border-neutral-200">
                    <h2 className="text-xl font-playfair font-bold gradient-text">ArtEnsemble</h2>
                  </div>

                  {/* Navigation items */}
                  {navigationItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <div
                        className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors duration-200 ${
                          isActive(item.href)
                            ? "bg-primary-50 text-primary-500"
                            : "text-neutral-600 hover:bg-neutral-50"
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                        data-testid={`link-mobile-${item.label.toLowerCase()}`}
                      >
                        <item.icon className="h-5 w-5" />
                        <span className="font-medium">{item.label}</span>
                      </div>
                    </Link>
                  ))}

                  {/* Auth section */}
                  <div className="pt-4 border-t border-neutral-200">
                    {isAuthenticated ? (
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3 p-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={user?.profileImageUrl} alt={user?.firstName || "User"} />
                            <AvatarFallback>
                              {user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium text-neutral-800">
                              {user?.firstName || "User"}
                            </div>
                            <div className="text-sm text-neutral-600">{user?.email}</div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          onClick={() => { setMobileMenuOpen(false); setLocation('/dashboard'); }}
                          className="w-full justify-start"
                          data-testid="button-mobile-profile"
                        >
                          <User className="mr-2 h-4 w-4" />
                          Your Profile
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={async () => {
                            if (onSignOut) {
                              onSignOut();
                            } else {
                              await authSignOut();
                              setLocation('/');
                            }
                          }}
                          className="w-full justify-start"
                          data-testid="button-mobile-signout"
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          Sign out
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Button 
                          variant="outline" 
                          onClick={() => { setMobileMenuOpen(false); setLocation('/signin'); }}
                          className="w-full justify-start"
                          data-testid="button-mobile-signin"
                        >
                          <User className="mr-2 h-4 w-4" />
                          Sign In
                        </Button>
                        <Button 
                          onClick={() => { setMobileMenuOpen(false); setLocation('/signin'); }}
                          className="w-full bg-primary-500 hover:bg-primary-600 justify-start"
                          data-testid="button-mobile-getstarted"
                        >
                          Get Started
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Sign In Modal (kept for backward compatibility; not auto-opened) */}
      <SignInModal
        isOpen={showSignInModal}
        onClose={() => setShowSignInModal(false)}
        onSuccess={(user) => {
          setShowSignInModal(false);
        }}
      />
    </nav>
  );
}
