import { EventBus, UIEvent } from './EventBus';

export interface InventoryItem {
  id: string;
  name: string;
  icon?: string;
  quantity: number;
}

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

  addItem(item: Omit<InventoryItem, 'quantity'>, quantity = 1): void {
    const existing = this.items.get(item.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.set(item.id, { ...item, quantity });
    }
    this.emit();
  }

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

  private emit(): void {
    EventBus.emit(UIEvent.InventoryChanged, this.getItems());
  }
}
