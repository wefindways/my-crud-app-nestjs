import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ItemsService, PAGE_SIZE } from './items.service';
import { InMemoryItemsRepository } from './repositories/in-memory-items.repository';
import { ITEMS_REPOSITORY } from './repositories/items.repository.interface';

describe('ItemsService (with InMemoryItemsRepository — DIP + LSP)', () => {
  let service: ItemsService;
  let repository: InMemoryItemsRepository;

  beforeEach(async () => {
    repository = new InMemoryItemsRepository();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ItemsService,
        {
          provide: ITEMS_REPOSITORY,
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get<ItemsService>(ItemsService);
  });

  describe('create', () => {
    it('creates an item with default pending status and null description when omitted', async () => {
      const created = await service.create({ title: 'Study SOLID principles' });

      expect(created.id).toBeDefined();
      expect(created.title).toBe('Study SOLID principles');
      expect(created.description).toBeNull();
      expect(created.status).toBe('pending');
      expect(created.createdAt).toBeInstanceOf(Date);
      expect(created.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('findAll', () => {
    it('returns empty results with totalPages = 0 when no items exist', async () => {
      const result = await service.findAll({});

      expect(result).toEqual({ items: [], total: 0, totalPages: 0 });
    });

    it('paginates with PAGE_SIZE = 10 and orders newest items first', async () => {
      for (let i = 1; i <= PAGE_SIZE + 2; i++) {
        await service.create({ title: `Task ${i}` });
      }

      const page1 = await service.findAll({ page: 1 });
      const page2 = await service.findAll({ page: 2 });

      expect(page1.total).toBe(12);
      expect(page1.totalPages).toBe(2);
      expect(page1.items).toHaveLength(10);
      expect(page1.items[0].title).toBe('Task 12');
      expect(page1.items[9].title).toBe('Task 3');

      expect(page2.items).toHaveLength(2);
      expect(page2.items[0].title).toBe('Task 2');
      expect(page2.items[1].title).toBe('Task 1');
    });

    it('filters by status and calculates totalPages for matching items only', async () => {
      const first = await service.create({ title: 'Pending task' });
      const second = await service.create({ title: 'Done task' });
      await service.update(second.id, { status: 'completed' });

      const completed = await service.findAll({ status: 'completed' });

      expect(completed.total).toBe(1);
      expect(completed.totalPages).toBe(1);
      expect(completed.items.map((item) => item.id)).toEqual([second.id]);
      expect(completed.items.map((item) => item.id)).not.toContain(first.id);
    });
  });

  describe('update', () => {
    it('updates provided fields, clears description with null, and bumps updatedAt', async () => {
      const created = await service.create({
        title: 'Draft',
        description: 'Initial notes',
      });

      const updated = await service.update(created.id, {
        title: 'Final',
        description: null,
        status: 'in_progress',
      });

      expect(updated.title).toBe('Final');
      expect(updated.description).toBeNull();
      expect(updated.status).toBe('in_progress');
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(
        created.updatedAt.getTime(),
      );
    });

    it('throws BadRequestException when no fields are provided', async () => {
      const created = await service.create({ title: 'Untouched' });

      await expect(service.update(created.id, {})).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws NotFoundException when item does not exist', async () => {
      await expect(
        service.update('00000000-0000-4000-8000-000000000000', {
          status: 'completed',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes an existing item and returns { deleted: true, id }', async () => {
      const created = await service.create({ title: 'Temporary task' });

      const result = await service.remove(created.id);
      const remaining = await service.findAll({});

      expect(result).toEqual({ deleted: true, id: created.id });
      expect(remaining.total).toBe(0);
    });

    it('throws NotFoundException when deleting a missing item', async () => {
      await expect(
        service.remove('00000000-0000-4000-8000-000000000000'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
