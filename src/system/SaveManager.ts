import { GameState } from './GameState';
import { InventoryManager } from './InventoryManager';

// localStorage에 직렬화해서 저장할 데이터의 모양.
interface SaveData {
  flags: Record<string, boolean>;
  currentSceneKey: string;
  items: ReturnType<InventoryManager['getItems']>;
}

const SAVE_KEY = 'desert-escape-save';

// 인스턴스를 만들 필요가 없는 순수 유틸리티라 전부 static 메서드로 구성했다.
export class SaveManager {
  static save(): void {
    const state = GameState.getInstance();
    const inventory = InventoryManager.getInstance();

    const data: SaveData = {
      flags: state.flags,
      currentSceneKey: state.currentSceneKey,
      items: inventory.getItems(),
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  static load(): boolean {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;

    try {
      const data = JSON.parse(raw) as SaveData;
      const state = GameState.getInstance();
      const inventory = InventoryManager.getInstance();

      state.flags = data.flags;
      state.currentSceneKey = data.currentSceneKey;

      // 기존 인벤토리를 비운 뒤 저장된 아이템을 다시 하나씩 채워 넣는다.
      inventory.clear();
      data.items.forEach((item) => inventory.addItem(item, item.quantity));

      return true;
    } catch {
      // 저장 데이터가 손상되어 JSON 파싱에 실패한 경우 로드 실패로 처리한다.
      return false;
    }
  }

  static hasSave(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null;
  }

  static clear(): void {
    localStorage.removeItem(SAVE_KEY);
  }
}
