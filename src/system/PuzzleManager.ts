// 레버 2개, 조각상 3개처럼 "여러 조각을 모두 맞춰야 완료되는" 퍼즐의 공통 로직.
// 씬마다 인스턴스를 하나씩 만들어 등록/해결 상태를 추적한다.
export interface PuzzlePiece {
  id: string;
  solved: boolean;
}

export type PuzzleCompleteCallback = () => void;

export class PuzzleManager {
  private pieces: Map<string, PuzzlePiece> = new Map();
  private onComplete?: PuzzleCompleteCallback;
  private completed = false;

  // 퍼즐을 구성할 조각을 미리 등록해 둔다 (예: 'lever-1', 'lever-2').
  register(id: string): void {
    this.pieces.set(id, { id, solved: false });
  }

  // 특정 조각을 해결 상태로 바꾸고, 전체 완료 여부를 즉시 확인한다.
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

  // 모든 조각이 해결됐을 때 실행할 콜백을 등록한다 (문 열기, 아이템 지급 등).
  onPuzzleComplete(callback: PuzzleCompleteCallback): void {
    this.onComplete = callback;
  }

  reset(): void {
    this.pieces.forEach((piece) => (piece.solved = false));
    this.completed = false;
  }

  private checkComplete(): void {
    // 등록된 조각이 하나도 없으면 완료로 취급하지 않는다(잘못된 설정 방지).
    if (this.pieces.size === 0) return;
    const allSolved = Array.from(this.pieces.values()).every((p) => p.solved);
    // completed 플래그로 중복 실행을 막아, onComplete 콜백이 한 번만 호출되게 한다.
    if (allSolved && !this.completed) {
      this.completed = true;
      this.onComplete?.();
    }
  }
}
