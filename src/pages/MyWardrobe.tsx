import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ClothingCard } from '@/components/ClothingCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useWardrobeStore } from '@/store/useWardrobeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { supabase } from '@/integrations/supabase/client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function MyWardrobe() {
  const { items, setItems, removeItem, loading, setLoading } = useWardrobeStore();
  const user = useAuthStore((s) => s.user);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterColor, setFilterColor] = useState('All');
  const [filterSeason, setFilterSeason] = useState('All');

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    supabase
      .from('wardrobe')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setItems(data as any);
        setLoading(false);
      });
  }, [user]);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('wardrobe').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete');
    } else {
      removeItem(id);
      toast.success('Item deleted');
    }
  };

  const filteredItems = items.filter((item) => {
    if (filterCategory !== 'All' && item.category !== filterCategory) return false;
    if (filterColor !== 'All' && item.color !== filterColor) return false;
    if (filterSeason !== 'All' && item.season !== filterSeason) return false;
    return true;
  });

  const uniqueColors = ['All', ...new Set(items.map((i) => i.color))];
  const uniqueSeasons = ['All', ...new Set(items.map((i) => i.season))];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">My Wardrobe</h2>
          <p className="text-muted-foreground text-sm">{items.length} items in your wardrobe</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {['All', 'Tops', 'Bottoms', 'Shoes', 'Jackets'].map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterColor} onValueChange={setFilterColor}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Color" />
            </SelectTrigger>
            <SelectContent>
              {uniqueColors.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterSeason} onValueChange={setFilterSeason}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Season" />
            </SelectTrigger>
            <SelectContent>
              {uniqueSeasons.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <ClothingCard key={item.id} item={item} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            No items found matching your filters.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
