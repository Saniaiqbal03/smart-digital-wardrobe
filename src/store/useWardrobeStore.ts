import { create } from 'zustand';

export interface ClothingItem {
  id: string;
  image_url: string;
  category: 'Tops' | 'Bottoms' | 'Shoes' | 'Jackets';
  color: string;
  season: string;
  style: string;
  user_id: string;
  created_at: string;
}

export interface OutfitResult {
  top: ClothingItem;
  bottom: ClothingItem;
  shoes: ClothingItem;
  jacket?: ClothingItem;
  score: number;
}

interface WardrobeState {
  items: ClothingItem[];
  loading: boolean;
  generatedOutfit: OutfitResult | null;
  setItems: (items: ClothingItem[]) => void;
  setLoading: (loading: boolean) => void;
  setGeneratedOutfit: (outfit: OutfitResult | null) => void;
  addItem: (item: ClothingItem) => void;
  removeItem: (id: string) => void;
}

export const useWardrobeStore = create<WardrobeState>((set) => ({
  items: [],
  loading: false,
  generatedOutfit: null,

  setItems: (items) => set({ items }),
  setLoading: (loading) => set({ loading }),
  setGeneratedOutfit: (outfit) => set({ generatedOutfit: outfit }),
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
}));
