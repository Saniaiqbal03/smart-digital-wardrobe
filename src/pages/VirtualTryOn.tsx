import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Scene } from '@/components/three/Scene';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useWardrobeStore } from '@/store/useWardrobeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { supabase } from '@/integrations/supabase/client';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import type { ClothingItem } from '@/store/useWardrobeStore';

export default function VirtualTryOn() {
  const { items, setItems, generatedOutfit } = useWardrobeStore();
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(true);

  const [selectedTop, setSelectedTop] = useState<string>('');
  const [selectedBottom, setSelectedBottom] = useState<string>('');
  const [selectedShoes, setSelectedShoes] = useState<string>('');
  const [selectedJacket, setSelectedJacket] = useState<string>('');

  const tops = items.filter((i) => i.category === 'Tops');
  const bottoms = items.filter((i) => i.category === 'Bottoms');
  const shoes = items.filter((i) => i.category === 'Shoes');
  const jackets = items.filter((i) => i.category === 'Jackets');

  useEffect(() => {
    if (!user) return;
    supabase
      .from('wardrobe')
      .select('*')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setItems(data as any);
        setLoading(false);
      });
  }, [user]);

  // Auto-select from generated outfit
  useEffect(() => {
    if (generatedOutfit) {
      setSelectedTop(generatedOutfit.top.id);
      setSelectedBottom(generatedOutfit.bottom.id);
      setSelectedShoes(generatedOutfit.shoes.id);
      if (generatedOutfit.jacket) setSelectedJacket(generatedOutfit.jacket.id);
    }
  }, [generatedOutfit]);

  const getColor = (id: string): string => {
    return items.find((i) => i.id === id)?.color || 'Gray';
  };

  const topColor = getColor(selectedTop);
  const bottomColor = getColor(selectedBottom);
  const shoesColor = getColor(selectedShoes);
  const jacketColor = selectedJacket ? getColor(selectedJacket) : undefined;

  if (loading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Virtual Try-On</h2>
          <p className="text-muted-foreground text-sm">
            Select items to preview on the 3D mannequin. Drag to rotate, scroll to zoom.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4 lg:col-span-1">
            <div>
              <label className="text-sm font-medium mb-1 block">Top</label>
              <Select value={selectedTop} onValueChange={setSelectedTop}>
                <SelectTrigger><SelectValue placeholder="Select top" /></SelectTrigger>
                <SelectContent>
                  {tops.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.color} {t.style} Top</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Bottom</label>
              <Select value={selectedBottom} onValueChange={setSelectedBottom}>
                <SelectTrigger><SelectValue placeholder="Select bottom" /></SelectTrigger>
                <SelectContent>
                  {bottoms.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.color} {b.style} Bottom</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Shoes</label>
              <Select value={selectedShoes} onValueChange={setSelectedShoes}>
                <SelectTrigger><SelectValue placeholder="Select shoes" /></SelectTrigger>
                <SelectContent>
                  {shoes.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.color} {s.style} Shoes</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Jacket (optional)</label>
              <Select value={selectedJacket} onValueChange={setSelectedJacket}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {jackets.map((j) => (
                    <SelectItem key={j.id} value={j.id}>{j.color} {j.style} Jacket</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedJacket && selectedJacket !== 'none' && (
              <Button variant="outline" className="w-full" onClick={() => setSelectedJacket('')}>
                Remove Jacket
              </Button>
            )}
          </div>

          {/* 3D Scene */}
          <div className="lg:col-span-2 h-[500px]">
            <Scene
              topColor={topColor}
              bottomColor={bottomColor}
              shoesColor={shoesColor}
              jacketColor={selectedJacket && selectedJacket !== 'none' ? jacketColor : undefined}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
