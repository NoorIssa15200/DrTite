
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Landing from "./pages/Landing";
import AuthPage from "./components/auth/AuthPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

const AppContent = () => {
  const { user, isLoading } = useAuth();
  const [showLanding, setShowLanding] = useState(true);

  useEffect(() => {
    console.log('AppContent - User state:', user?.email, 'Loading:', isLoading);
    
    // Check for email confirmation success in URL
    const urlParams = new URLSearchParams(window.location.search);
    const isConfirmed = urlParams.get('confirmed') === 'true';
    
    if (user) {
      console.log('User authenticated, hiding landing page');
      setShowLanding(false);
      
      // If user just confirmed email, clean up URL
      if (isConfirmed) {
        window.history.replaceState({}, '', '/');
      }
    } else if (!isLoading) {
      console.log('No user and not loading, show landing');
      setShowLanding(true);
    }
  }, [user, isLoading]);

  console.log('AppContent render - User:', user?.email, 'Loading:', isLoading, 'Show Landing:', showLanding);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading AI Attendance System...</p>
          <p className="text-sm text-gray-400 mt-2">Please wait while we set up your session</p>
        </div>
      </div>
    );
  }

  // If user is authenticated, show main app
  if (user) {
    console.log('Showing main app for user:', user.email);
    return (
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/dashboard" element={<Index />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    );
  }

  // Show landing page if user hasn't clicked get started
  if (showLanding) {
    console.log('Showing landing page');
    return (
      <Routes>
        <Route path="/" element={<Landing onGetStarted={() => setShowLanding(false)} />} />
        <Route path="/landing" element={<Landing onGetStarted={() => setShowLanding(false)} />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="*" element={<Landing onGetStarted={() => setShowLanding(false)} />} />
      </Routes>
    );
  }

  // Show auth page if user clicked get started but isn't authenticated
  console.log('Showing auth page');
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/landing" element={<Landing onGetStarted={() => setShowLanding(false)} />} />
      <Route path="*" element={<AuthPage />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AppContent />
        </TooltipProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
