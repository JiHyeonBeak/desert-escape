import { EventBus, UIEvent } from './EventBus';

export interface InventoryItem {
  id: string;
  name: string;
  icon?: string;
  quantity: number;
}

// 게임 전체에서 공유하는 인벤토리 싱글턴. Hotbar/Inventory UI, SaveManager가
// 모두 이 인스턴스를 통해 아이템을 읽고 쓴다.
export class InventoryManager {
  private static instance: InventoryManager;
  private items: Map<string, InventoryItem> = new Map();

  private constructor() {}

  static getInstance(): InventoryManager {
    if (!InventoryManager.instance) {
      InventoryManager.instance = new InventoryManager();
    }
    return InventoryManager.instance;
  }

  // 이미 갖고 있는 아이템이면 수량만 더하고, 없으면 새로 추가한다.
  addItem(item: Omit<InventoryItem, 'quantity'>, quantity = 1): void {
    const existing = this.items.get(item.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.set(item.id, { ...item, quantity });
    }
    this.emit();
  }

  // 보유 수량보다 많이 빼려고 하면 실패(false)로 처리해 소비 로직에서 검증할 수 있게 한다.
  removeItem(id: string, quantity = 1): boolean {
    const existing = this.items.get(id);
    if (!existing || existing.quantity < quantity) return false;
    existing.quantity -= quantity;
    if (existing.quantity <= 0) this.items.delete(id);
    this.emit();
    return true;
  }

  hasItem(id: string, quantity = 1): boolean {
    const existing = this.items.get(id);
    return !!existing && existing.quantity >= quantity;
  }

  getItems(): InventoryItem[] {
    return Array.from(this.items.values());
  }

  clear(): void {
    this.items.clear();
    this.emit();
  }

  // 인벤토리가 바뀔 때마다 Hotbar/Inventory UI가 다시 그려지도록 알린다.
  private emit(): void {
    EventBus.emit(UIEvent.InventoryChanged, this.getItems());
  }
}
