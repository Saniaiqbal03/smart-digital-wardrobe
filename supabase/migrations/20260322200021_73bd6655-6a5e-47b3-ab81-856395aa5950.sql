-- Create wardrobe table
CREATE TABLE public.wardrobe (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Tops', 'Bottoms', 'Shoes', 'Jackets')),
  color TEXT NOT NULL,
  season TEXT NOT NULL,
  style TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.wardrobe ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own wardrobe" ON public.wardrobe FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own items" ON public.wardrobe FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own items" ON public.wardrobe FOR DELETE USING (auth.uid() = user_id);

-- Storage bucket for clothing images
INSERT INTO storage.buckets (id, name, public) VALUES ('wardrobe-images', 'wardrobe-images', true);

-- Storage policies
CREATE POLICY "Wardrobe images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'wardrobe-images');
CREATE POLICY "Users can upload wardrobe images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'wardrobe-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete wardrobe images" ON storage.objects FOR DELETE USING (bucket_id = 'wardrobe-images' AND auth.uid()::text = (storage.foldername(name))[1]);