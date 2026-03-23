import { useState, useRef } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuthStore } from '@/store/useAuthStore';
import { useWardrobeStore } from '@/store/useWardrobeStore';
import { supabase } from '@/integrations/supabase/client';
import { detectDominantColor } from '@/utils/colorDetection';
import { detectStyle } from '@/utils/outfitScoring';
import { toast } from 'sonner';
import { Upload, ImageIcon } from 'lucide-react';

const CATEGORIES = ['Tops', 'Bottoms', 'Shoes', 'Jackets'] as const;
const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter', 'All Season'];
const STYLES = ['Casual', 'Formal', 'Sporty', 'Streetwear', 'Party', 'Classic', 'Bohemian'];

export default function AddClothes() {
  const user = useAuthStore((s) => s.user);
  const addItem = useWardrobeStore((s) => s.addItem);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [category, setCategory] = useState('');
  const [season, setSeason] = useState('');
  const [style, setStyle] = useState('');
  const [detectedColor, setDetectedColor] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));

    // Auto-detect color
    try {
      const color = await detectDominantColor(f);
      setDetectedColor(color);
      toast.success(`Detected color: ${color}`);
    } catch {
      toast.error('Could not detect color');
    }

    // Auto-detect style from filename
    if (category) {
      setStyle(detectStyle(category, f.name));
    }
  };

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    if (file) {
      setStyle(detectStyle(val, file.name));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user || !category || !season || !style) {
      toast.error('Please fill all fields and upload an image');
      return;
    }

    setLoading(true);

    try {
      // Upload image to storage
      const ext = file.name.split('.').pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('wardrobe-images').upload(path, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('wardrobe-images').getPublicUrl(path);

      // Insert wardrobe item
      const { data, error } = await supabase.from('wardrobe').insert({
        user_id: user.id,
        image_url: urlData.publicUrl,
        category,
        color: detectedColor || 'Unknown',
        season,
        style,
      }).select().single();

      if (error) throw error;

      addItem(data as any);
      toast.success('Clothing item added!');

      // Reset form
      setFile(null);
      setPreview('');
      setCategory('');
      setSeason('');
      setStyle('');
      setDetectedColor('');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err: any) {
      toast.error(err.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Add Clothes</h2>
          <p className="text-muted-foreground text-sm">Upload and categorize your clothing items.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Image Upload */}
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors bg-muted/50"
          >
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-lg object-contain" />
            ) : (
              <div className="space-y-2">
                <Upload className="h-10 w-10 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Click to upload image</p>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>

          {detectedColor && (
            <div className="flex items-center gap-2 p-3 bg-accent/10 rounded-lg border">
              <div className="w-5 h-5 rounded-full border" style={{ backgroundColor: detectedColor.toLowerCase() }} />
              <span className="text-sm font-medium">Detected Color: {detectedColor}</span>
            </div>
          )}

          <Select value={category} onValueChange={handleCategoryChange}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={season} onValueChange={setSeason}>
            <SelectTrigger>
              <SelectValue placeholder="Season" />
            </SelectTrigger>
            <SelectContent>
              {SEASONS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={style} onValueChange={setStyle}>
            <SelectTrigger>
              <SelectValue placeholder="Style" />
            </SelectTrigger>
            <SelectContent>
              {STYLES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Add to Wardrobe'}
          </Button>
        </form>
      </div>
    </DashboardLayout>
  );
}
