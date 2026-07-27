export interface PuzzlePiece {
  id: string;
  solved: boolean;
}

export type PuzzleCompleteCallback = () => void;

export class PuzzleManager {
  private pieces: Map<string, PuzzlePiece> = new Map();
  private onComplete?: PuzzleCompleteCallback;
  private completed = false;

  register(id: string): void {
    this.pieces.set(id, { id, solved: false });
  }

  solve(id: string): void {
    const piece = this.pieces.get(id);
    if (!piece) return;
    piece.solved = true;
    this.checkComplete();
  }

  isSolved(id: string): boolean {
    return !!this.pieces.get(id)?.solved;
  }

  isComplete(): boolean {
    return this.completed;
  }

  onPuzzleComplete(callback: PuzzleCompleteCallback): void {
    this.onComplete = callback;
  }

  reset(): void {
    this.pieces.forEach((piece) => (piece.solved = false));
    this.completed = false;
  }

  private checkComplete(): void {
    if (this.pieces.size === 0) return;
    const allSolved = Array.from(this.pieces.values()).every((p) => p.solved);
    if (allSolved && !this.completed) {
      this.completed = true;
      this.onComplete?.();
    }
  }
}
