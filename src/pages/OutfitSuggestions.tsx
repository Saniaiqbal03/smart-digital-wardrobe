import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ClothingCard } from '@/components/ClothingCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWardrobeStore } from '@/store/useWardrobeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { generateBestOutfit } from '@/utils/outfitScoring';
import { supabase } from '@/integrations/supabase/client';
import { Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const OCCASIONS = ['Casual', 'Formal', 'Sporty', 'Party'];

export default function OutfitSuggestions() {
  const { items, setItems, generatedOutfit, setGeneratedOutfit } = useWardrobeStore();
  const user = useAuthStore((s) => s.user);
  const [occasion, setOccasion] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('wardrobe')
      .select('*')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setItems(data as any);
        setInitialLoading(false);
      });
  }, [user]);

  const handleGenerate = () => {
    if (!occasion) {
      toast.error('Please select an occasion');
      return;
    }

    setLoading(true);
    // Simulate processing delay for UX
    setTimeout(() => {
      const result = generateBestOutfit(items, occasion);
      if (result) {
        setGeneratedOutfit(result);
        toast.success(`Best outfit found! Score: ${result.score}`);
      } else {
        toast.error('Not enough items. Need at least 1 top, 1 bottom, and 1 pair of shoes.');
        setGeneratedOutfit(null);
      }
      setLoading(false);
    }, 800);
  };

  if (initialLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold">Outfit Suggestions</h2>
          <p className="text-muted-foreground text-sm">
            AI-powered outfit generation based on color & style compatibility scoring.
          </p>
        </div>

        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">Occasion</label>
            <Select value={occasion} onValueChange={setOccasion}>
              <SelectTrigger>
                <SelectValue placeholder="Select occasion" />
              </SelectTrigger>
              <SelectContent>
                {OCCASIONS.map((o) => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleGenerate} disabled={loading} className="gap-2">
            <Sparkles className="h-4 w-4" />
            {loading ? 'Generating...' : 'Generate Outfit'}
          </Button>
        </div>

        {generatedOutfit && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold">Best Outfit</h3>
              <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full font-medium">
                Score: {generatedOutfit.score}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">Top</p>
                <ClothingCard item={generatedOutfit.top} compact />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">Bottom</p>
                <ClothingCard item={generatedOutfit.bottom} compact />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">Shoes</p>
                <ClothingCard item={generatedOutfit.shoes} compact />
              </div>
              {generatedOutfit.jacket && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">Jacket</p>
                  <ClothingCard item={generatedOutfit.jacket} compact />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
