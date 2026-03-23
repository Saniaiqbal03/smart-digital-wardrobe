import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ClothingItem } from '@/store/useWardrobeStore';

interface Props {
  item: ClothingItem;
  onDelete?: (id: string) => void;
  compact?: boolean;
}

export function ClothingCard({ item, onDelete, compact }: Props) {
  return (
    <div className="bg-card border rounded-lg overflow-hidden transition-all hover:shadow-md animate-fade-in group">
      <div className={`relative ${compact ? 'h-32' : 'h-48'} bg-muted overflow-hidden`}>
        <img
          src={item.image_url}
          alt={item.category}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {onDelete && (
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
            onClick={() => onDelete(item.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="p-3 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">{item.category}</span>
          <span className="inline-block w-4 h-4 rounded-full border" style={{ backgroundColor: item.color.toLowerCase() }} />
        </div>
        {!compact && (
          <>
            <p className="text-xs text-muted-foreground">Color: {item.color}</p>
            <p className="text-xs text-muted-foreground">Style: {item.style}</p>
            <p className="text-xs text-muted-foreground">Season: {item.season}</p>
          </>
        )}
      </div>
    </div>
  );
}
