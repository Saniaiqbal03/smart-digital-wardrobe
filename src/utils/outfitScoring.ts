import type { ClothingItem, OutfitResult } from '@/store/useWardrobeStore';

// Color compatibility matrix - higher = more compatible
const COLOR_COMPATIBILITY: Record<string, Record<string, number>> = {
  Black: { White: 10, Gray: 9, Red: 8, Blue: 8, Pink: 7, Green: 6, Yellow: 5, Orange: 6, Purple: 7, Teal: 7, Brown: 8, Navy: 7, Black: 4 },
  White: { Black: 10, Gray: 8, Blue: 9, Red: 7, Pink: 8, Green: 7, Yellow: 7, Orange: 6, Purple: 7, Teal: 8, Brown: 7, Navy: 8, White: 3 },
  Gray: { Black: 9, White: 8, Blue: 8, Red: 7, Pink: 7, Green: 6, Yellow: 5, Orange: 5, Purple: 6, Teal: 7, Brown: 6, Navy: 7, Gray: 5 },
  Blue: { White: 9, Black: 8, Gray: 8, Brown: 7, Teal: 5, Green: 4, Red: 3, Pink: 5, Yellow: 4, Orange: 3, Purple: 6, Navy: 9, Blue: 4 },
  Red: { Black: 8, White: 7, Gray: 7, Blue: 3, Yellow: 3, Green: 2, Pink: 3, Orange: 2, Purple: 4, Teal: 3, Brown: 5, Navy: 4, Red: 2 },
  Green: { Black: 6, White: 7, Gray: 6, Brown: 7, Blue: 4, Yellow: 5, Red: 2, Pink: 3, Orange: 4, Purple: 3, Teal: 5, Navy: 5, Green: 3 },
  Yellow: { Black: 5, White: 7, Gray: 5, Blue: 4, Green: 5, Red: 3, Pink: 4, Orange: 4, Purple: 5, Teal: 5, Brown: 4, Navy: 3, Yellow: 2 },
  Pink: { Black: 7, White: 8, Gray: 7, Blue: 5, Green: 3, Yellow: 4, Red: 3, Orange: 3, Purple: 6, Teal: 4, Brown: 4, Navy: 4, Pink: 3 },
  Orange: { Black: 6, White: 6, Gray: 5, Blue: 3, Green: 4, Yellow: 4, Red: 2, Pink: 3, Purple: 3, Teal: 4, Brown: 8, Navy: 3, Orange: 2 },
  Purple: { Black: 7, White: 7, Gray: 6, Blue: 6, Pink: 6, Yellow: 5, Red: 4, Green: 3, Orange: 3, Teal: 5, Brown: 5, Navy: 6, Purple: 3 },
  Teal: { Black: 7, White: 8, Gray: 7, Blue: 5, Green: 5, Yellow: 5, Red: 3, Pink: 4, Orange: 4, Purple: 5, Brown: 6, Navy: 6, Teal: 3 },
  Brown: { Black: 8, White: 7, Gray: 6, Blue: 7, Red: 5, Green: 7, Orange: 8, Yellow: 4, Pink: 4, Purple: 5, Teal: 6, Brown: 5, Navy: 6 },
  Navy: { Black: 7, White: 8, Gray: 7, Blue: 9, Teal: 8, Green: 5, Red: 4, Pink: 4, Yellow: 3, Orange: 3, Purple: 6, Brown: 6, Navy: 5 },
};

// Style compatibility rules
const STYLE_COMPATIBILITY: Record<string, Record<string, number>> = {
  Casual: { Casual: 10, Sporty: 6, Streetwear: 7, Formal: 2, Party: 3, Bohemian: 5 },
  Formal: { Formal: 10, Classic: 9, Party: 5, Casual: 2, Sporty: 1, Streetwear: 1 },
  Sporty: { Sporty: 10, Casual: 6, Streetwear: 7, Formal: 1, Party: 2, Bohemian: 3 },
  Streetwear: { Streetwear: 10, Casual: 7, Sporty: 7, Party: 4, Formal: 1, Bohemian: 4 },
  Party: { Party: 10, Formal: 5, Streetwear: 4, Casual: 3, Bohemian: 5, Sporty: 2 },
  Classic: { Classic: 10, Formal: 9, Casual: 5, Party: 5, Sporty: 3, Bohemian: 3 },
  Bohemian: { Bohemian: 10, Casual: 5, Party: 5, Streetwear: 4, Sporty: 3, Formal: 2 },
};

// Occasion scoring
const OCCASION_STYLE_SCORES: Record<string, Record<string, number>> = {
  Casual: { Casual: 10, Sporty: 7, Streetwear: 8, Bohemian: 6, Classic: 5, Formal: 2, Party: 3 },
  Formal: { Formal: 10, Classic: 9, Party: 5, Casual: 3, Bohemian: 2, Sporty: 1, Streetwear: 1 },
  Sporty: { Sporty: 10, Casual: 7, Streetwear: 6, Bohemian: 2, Classic: 3, Formal: 1, Party: 2 },
Party: { Party: 15, Streetwear: 8, Formal: 7, Bohemian: 7, Casual: 6, Classic: 6, Sporty: 3 },
};

function getColorScore(color1: string, color2: string): number {
  return COLOR_COMPATIBILITY[color1]?.[color2] ?? 5;
}

function getStyleScore(style1: string, style2: string): number {
  return STYLE_COMPATIBILITY[style1]?.[style2] ?? 5;
}

function getOccasionScore(style: string, occasion: string): number {
  return OCCASION_STYLE_SCORES[occasion]?.[style] ?? 5;
}

export function generateBestOutfit(
  items: ClothingItem[],
  occasion: string
): OutfitResult | null {
  const tops = items.filter((i) => i.category === 'Tops');
  const bottoms = items.filter((i) => i.category === 'Bottoms');
  const shoes = items.filter((i) => i.category === 'Shoes');
  const jackets = items.filter((i) => i.category === 'Jackets');

  if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
    return null;
  }

  let bestOutfit: OutfitResult | null = null;
  let bestScore = -Infinity;

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoe of shoes) {
        // Score without jacket
        const baseScore = scoreOutfit(top, bottom, shoe, undefined, occasion);
        if (baseScore > bestScore) {
          bestScore = baseScore;
          bestOutfit = { top, bottom, shoes: shoe, score: baseScore };
        }

        // Score with each jacket
        for (const jacket of jackets) {
          const jacketScore = scoreOutfit(top, bottom, shoe, jacket, occasion);
          if (jacketScore > bestScore) {
            bestScore = jacketScore;
            bestOutfit = { top, bottom, shoes: shoe, jacket, score: jacketScore };
          }
        }
      }
    }
  }

  return bestOutfit;
}

function scoreOutfit(
  top: ClothingItem,
  bottom: ClothingItem,
  shoes: ClothingItem,
  jacket: ClothingItem | undefined,
  occasion: string
): number {
  let colorScore = 0;
  let styleScore = 0;
  let occasionScore = 0;

  // Color compatibility between all pairs
  colorScore += getColorScore(top.color, bottom.color);
  colorScore += getColorScore(top.color, shoes.color);
  colorScore += getColorScore(bottom.color, shoes.color);

  // Style compatibility
  styleScore += getStyleScore(top.style, bottom.style);
  styleScore += getStyleScore(top.style, shoes.style);

  // Occasion fitness
  occasionScore += getOccasionScore(top.style, occasion);
  occasionScore += getOccasionScore(bottom.style, occasion);
  occasionScore += getOccasionScore(shoes.style, occasion);

  if (jacket) {
    colorScore += getColorScore(jacket.color, top.color);
    colorScore += getColorScore(jacket.color, bottom.color);
    styleScore += getStyleScore(jacket.style, top.style);
    occasionScore += getOccasionScore(jacket.style, occasion);
  }

  return colorScore + styleScore + occasionScore;
}

// Style detection from category keywords
export function detectStyle(category: string, name?: string): string {
  const text = (name || '').toLowerCase();
  if (text.includes('frock') || text.includes('dress') || text.includes('gown') || text.includes('sequin') || text.includes('silk') || text.includes('heel') || text.includes('cocktail')) return 'Party';
  if (text.includes('blazer') || text.includes('suit') || text.includes('dress shirt')) return 'Formal';
  if (text.includes('hoodie') || text.includes('sweatshirt') || text.includes('jeans')) return 'Casual';
  if (text.includes('jersey') || text.includes('track') || text.includes('sneaker')) return 'Sporty';
  if (text.includes('leather') || text.includes('boots')) return 'Streetwear';

  // Default by category
  const defaults: Record<string, string> = {
    Tops: 'Casual',
    Bottoms: 'Casual',
    Shoes: 'Casual',
    Jackets: 'Casual',
  };
  return defaults[category] || 'Casual';
}
