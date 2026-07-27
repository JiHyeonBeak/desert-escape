import { GameState } from './GameState';
import { InventoryManager } from './InventoryManager';

interface SaveData {
  flags: Record<string, boolean>;
  currentSceneKey: string;
  items: ReturnType<InventoryManager['getItems']>;
}

const SAVE_KEY = 'desert-escape-save';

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

      inventory.clear();
      data.items.forEach((item) => inventory.addItem(item, item.quantity));

      return true;
    } catch {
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
