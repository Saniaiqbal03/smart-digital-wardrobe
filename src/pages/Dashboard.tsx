import { useEffect } from 'react';
import { useWardrobeStore } from '@/store/useWardrobeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ClothingCard } from '@/components/ClothingCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { supabase } from '@/integrations/supabase/client';
import { Shirt, Plus, Sparkles, Box } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { items, setItems, setLoading, loading } = useWardrobeStore();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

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

  const stats = [
    { label: 'Total Items', value: items.length, icon: Shirt, color: 'bg-primary' },
    { label: 'Tops', value: items.filter((i) => i.category === 'Tops').length, icon: Plus, color: 'bg-secondary' },
    { label: 'Bottoms', value: items.filter((i) => i.category === 'Bottoms').length, icon: Sparkles, color: 'bg-accent' },
    { label: 'Shoes', value: items.filter((i) => i.category === 'Shoes').length, icon: Box, color: 'bg-foreground' },
  ];

  const recentItems = items.slice(0, 4);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold">Welcome back!</h2>
          <p className="text-muted-foreground">Here's your wardrobe overview.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card border rounded-lg p-4 flex items-center gap-4 animate-slide-in">
              <div className={`${stat.color} text-primary-foreground p-3 rounded-lg`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recently Added</h3>
            <button onClick={() => navigate('/wardrobe')} className="text-sm text-primary hover:underline">
              View all
            </button>
          </div>
          {loading ? (
            <LoadingSpinner />
          ) : recentItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recentItems.map((item) => (
                <ClothingCard key={item.id} item={item} compact />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-card border rounded-lg">
              <Shirt className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No clothes yet. Start building your wardrobe!</p>
              <button onClick={() => navigate('/add-clothes')} className="text-primary text-sm mt-2 hover:underline">
                Add your first item →
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
