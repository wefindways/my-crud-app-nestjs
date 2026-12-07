import { Injectable } from '@nestjs/common';
import { count, eq } from 'drizzle-orm';
import { DrizzleService } from '../../database/drizzle.service';
import { items } from '../../database/schema';
import { buildItemsWhere, resolveItemsSort } from './item-query.strategies';
import type {
  CreateItemInput,
  FindItemsPage,
  FindItemsParams,
  IItemsRepository,
  ItemRecord,
  UpdateItemInput,
} from './items.repository.interface';

@Injectable()
export class DrizzleItemsRepository implements IItemsRepository {
  constructor(private readonly drizzle: DrizzleService) {}

  async findPaginated({
    filter,
    limit,
    offset,
    sortBy = 'newest',
  }: FindItemsParams): Promise<FindItemsPage> {
    const where = buildItemsWhere(filter);
    const orderBy = resolveItemsSort(sortBy);

    const [rows, countRows] = await Promise.all([
      this.drizzle.db
        .select()
        .from(items)
        .where(where)
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset),
      this.drizzle.db.select({ total: count() }).from(items).where(where),
    ]);

    return {
      items: rows,
      total: Number(countRows[0]?.total ?? 0),
    };
  }

  async findById(id: string): Promise<ItemRecord | null> {
    const [item] = await this.drizzle.db
      .select()
      .from(items)
      .where(eq(items.id, id))
      .limit(1);

    return item ?? null;
  }

  async create(data: CreateItemInput): Promise<ItemRecord> {
    const [created] = await this.drizzle.db
      .insert(items)
      .values({
        title: data.title,
        description: data.description ?? null,
      })
      .returning();

    return created;
  }

  async update(id: string, data: UpdateItemInput): Promise<ItemRecord | null> {
    const [updated] = await this.drizzle.db
      .update(items)
      .set({
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.status !== undefined && { status: data.status }),
        updatedAt: data.updatedAt,
      })
      .where(eq(items.id, id))
      .returning();

    return updated ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.drizzle.db
      .delete(items)
      .where(eq(items.id, id))
      .returning({ id: items.id });

    return deleted.length > 0;
  }
}
