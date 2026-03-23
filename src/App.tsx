import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useAuthStore } from '@/store/useAuthStore';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import Index from './pages/Index';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddClothes from './pages/AddClothes';
import MyWardrobe from './pages/MyWardrobe';
import OutfitSuggestions from './pages/OutfitSuggestions';
import VirtualTryOn from './pages/VirtualTryOn';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

const App = () => {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/add-clothes" element={<ProtectedRoute><AddClothes /></ProtectedRoute>} />
            <Route path="/wardrobe" element={<ProtectedRoute><MyWardrobe /></ProtectedRoute>} />
            <Route path="/outfits" element={<ProtectedRoute><OutfitSuggestions /></ProtectedRoute>} />
            <Route path="/try-on" element={<ProtectedRoute><VirtualTryOn /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
