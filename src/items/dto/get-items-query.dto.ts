import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import { ITEM_STATUSES, type ItemStatus } from '../../database/schema';

export class GetItemsQueryDto {
  @ApiPropertyOptional({
    enum: ITEM_STATUSES,
    description: 'Filter items by status',
  })
  @Transform(({ value }: { value: unknown }) => (value === '' ? undefined : value))
  @IsOptional()
  @IsIn(ITEM_STATUSES)
  status?: ItemStatus;

  @ApiPropertyOptional({
    example: 1,
    minimum: 1,
    default: 1,
    description: '1-based page number (10 items per page)',
  })
  @Transform(({ value }: { value: unknown }) => {
    if (value === undefined || value === null || value === '') return undefined;
    return Number(value);
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;
}
