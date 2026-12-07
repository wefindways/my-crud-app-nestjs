import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateItemDto } from './dto/create-item.dto';
import type { GetItemsQueryDto } from './dto/get-items-query.dto';
import type { UpdateItemDto } from './dto/update-item.dto';
import {
  ITEMS_REPOSITORY,
  type IItemsRepository,
  type ItemRecord,
} from './repositories/items.repository.interface';

export const PAGE_SIZE = 10;

export interface PaginatedItemsResponse {
  items: ItemRecord[];
  total: number;
  totalPages: number;
}

export interface DeleteItemResponse {
  deleted: true;
  id: string;
}

@Injectable()
export class ItemsService {
  constructor(
    @Inject(ITEMS_REPOSITORY)
    private readonly itemsRepository: IItemsRepository,
  ) {}

  async findAll(query: GetItemsQueryDto): Promise<PaginatedItemsResponse> {
    const page = query.page ?? 1;
    const offset = (page - 1) * PAGE_SIZE;

    const { items, total } = await this.itemsRepository.findPaginated({
      filter: { status: query.status },
      limit: PAGE_SIZE,
      offset,
      sortBy: 'newest',
    });

    return {
      items,
      total,
      totalPages: Math.ceil(total / PAGE_SIZE),
    };
  }

  async create(dto: CreateItemDto): Promise<ItemRecord> {
    return this.itemsRepository.create({
      title: dto.title,
      description: dto.description ?? null,
    });
  }

  async update(id: string, dto: UpdateItemDto): Promise<ItemRecord> {
    const hasUpdates =
      dto.title !== undefined ||
      dto.description !== undefined ||
      dto.status !== undefined;

    if (!hasUpdates) {
      throw new BadRequestException(
        'At least one field (title, description, or status) must be provided',
      );
    }

    const updated = await this.itemsRepository.update(id, {
      title: dto.title,
      description: dto.description,
      status: dto.status,
      updatedAt: new Date(),
    });

    if (!updated) {
      throw new NotFoundException(`Item ${id} not found`);
    }

    return updated;
  }

  async remove(id: string): Promise<DeleteItemResponse> {
    const deleted = await this.itemsRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException(`Item ${id} not found`);
    }

    return { deleted: true, id };
  }
}
