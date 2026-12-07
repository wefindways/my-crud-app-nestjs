import type { ItemStatus } from '../../database/schema';

export const ITEMS_REPOSITORY = Symbol('ITEMS_REPOSITORY');

export type ItemSortOrder = 'newest' | 'oldest';

export interface ItemRecord {
  id: string;
  title: string;
  description: string | null;
  status: ItemStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ItemsFilter {
  status?: ItemStatus;
}

export interface FindItemsParams {
  filter: ItemsFilter;
  limit: number;
  offset: number;
  sortBy?: ItemSortOrder;
}

export interface FindItemsPage {
  items: ItemRecord[];
  total: number;
}

export interface CreateItemInput {
  title: string;
  description?: string | null;
}

export interface UpdateItemInput {
  title?: string;
  description?: string | null;
  status?: ItemStatus;
  updatedAt: Date;
}

export interface IItemsRepository {
  findPaginated(params: FindItemsParams): Promise<FindItemsPage>;
  findById(id: string): Promise<ItemRecord | null>;
  create(data: CreateItemInput): Promise<ItemRecord>;
  update(id: string, data: UpdateItemInput): Promise<ItemRecord | null>;
  delete(id: string): Promise<boolean>;
}
