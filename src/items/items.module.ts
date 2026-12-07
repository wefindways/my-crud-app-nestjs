import { Module } from '@nestjs/common';
import { DrizzleModule } from '../database/drizzle.module';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';
import { DrizzleItemsRepository } from './repositories/drizzle-items.repository';
import { ITEMS_REPOSITORY } from './repositories/items.repository.interface';

@Module({
  imports: [DrizzleModule],
  controllers: [ItemsController],
  providers: [
    ItemsService,
    {
      provide: ITEMS_REPOSITORY,
      useClass: DrizzleItemsRepository,
    },
  ],
})
export class ItemsModule {}
