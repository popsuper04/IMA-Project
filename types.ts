
export interface CardType {
  id: number;
  symbol: string;
  imageUrl?: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface GameState {
  cards: CardType[];
  moves: number;
  time: number;
  isGameOver: boolean;
  flippedIndices: number[];
  isGenerating: boolean;
  generationProgress: number;
}
