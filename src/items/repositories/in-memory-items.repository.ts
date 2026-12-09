import { randomUUID } from 'node:crypto';
import type {
  CreateItemInput,
  FindItemsPage,
  FindItemsParams,
  IItemsRepository,
  ItemRecord,
  ItemSortOrder,
  UpdateItemInput,
} from './items.repository.interface';

const SORT_COMPARATORS: Record<
  ItemSortOrder,
  (a: ItemRecord, b: ItemRecord) => number
> = {
  newest: (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
};

export class InMemoryItemsRepository implements IItemsRepository {
  private readonly store = new Map<string, ItemRecord>();
  private lastTimestamp = 0;

  findPaginated({
    filter,
    limit,
    offset,
    sortBy = 'newest',
  }: FindItemsParams): Promise<FindItemsPage> {
    const filtered = Array.from(this.store.values()).filter((item) =>
      filter.status ? item.status === filter.status : true,
    );

    filtered.sort(SORT_COMPARATORS[sortBy]);

    return Promise.resolve({
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
    });
  }

  create(data: CreateItemInput): Promise<ItemRecord> {
    const nowMs = Math.max(Date.now(), this.lastTimestamp + 1);
    this.lastTimestamp = nowMs;
    const now = new Date(nowMs);

    const record: ItemRecord = {
      id: randomUUID(),
      title: data.title,
      description: data.description ?? null,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    this.store.set(record.id, record);
    return Promise.resolve(record);
  }

  update(id: string, data: UpdateItemInput): Promise<ItemRecord | null> {
    const existing = this.store.get(id);
    if (!existing) return Promise.resolve(null);

    const updated: ItemRecord = {
      ...existing,
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status }),
      updatedAt: data.updatedAt,
    };

    this.store.set(id, updated);
    return Promise.resolve(updated);
  }

  delete(id: string): Promise<boolean> {
    return Promise.resolve(this.store.delete(id));
  }
}
