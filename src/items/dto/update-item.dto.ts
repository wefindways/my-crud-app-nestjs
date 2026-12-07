import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ITEM_STATUSES, type ItemStatus } from '../../database/schema';

export class UpdateItemDto {
  @ApiPropertyOptional({
    example: 'Finalize NestJS CRUD backend',
    minLength: 1,
    maxLength: 120,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title?: string;

  @ApiPropertyOptional({
    example: 'Updated notes (send null or empty string to clear)',
    nullable: true,
  })
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({
    enum: ITEM_STATUSES,
    example: 'in_progress',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(ITEM_STATUSES)
  status?: ItemStatus;
}
