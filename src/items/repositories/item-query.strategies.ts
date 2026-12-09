import { and, desc, eq, type SQL } from 'drizzle-orm';
import { items } from '../../database/schema';
import type { ItemsFilter, ItemSortOrder } from './items.repository.interface';

export type ItemFilterStrategy = (filter: ItemsFilter) => SQL | undefined;

const statusFilterStrategy: ItemFilterStrategy = (filter) =>
  filter.status ? eq(items.status, filter.status) : undefined;

export const ITEM_FILTER_STRATEGIES: readonly ItemFilterStrategy[] = [
  statusFilterStrategy,
];

export function buildItemsWhere(filter: ItemsFilter): SQL | undefined {
  const conditions = ITEM_FILTER_STRATEGIES
    .map((apply) => apply(filter))
    .filter((condition): condition is SQL => condition !== undefined);

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export const ITEM_SORT_STRATEGIES: Record<ItemSortOrder, () => SQL> = {
  newest: () => desc(items.createdAt),
};

export function resolveItemsSort(sortBy: ItemSortOrder = 'newest'): SQL {
  return ITEM_SORT_STRATEGIES[sortBy]();
}
