import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateItemDto } from './dto/create-item.dto';
import { GetItemsQueryDto } from './dto/get-items-query.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { ItemsService } from './items.service';

@ApiTags('items')
@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  @ApiOperation({ summary: 'List items with optional status filter and pagination' })
  @ApiOkResponse({ description: 'Paginated list of items ordered newest first' })
  @ApiBadRequestResponse({ description: 'Invalid status or page query parameter' })
  findAll(@Query() query: GetItemsQueryDto) {
    return this.itemsService.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new item' })
  @ApiCreatedResponse({ description: 'Item created' })
  @ApiBadRequestResponse({ description: 'Validation failed' })
  create(@Body() dto: CreateItemDto) {
    return this.itemsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing item' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Item UUID' })
  @ApiOkResponse({ description: 'Item updated' })
  @ApiBadRequestResponse({ description: 'Invalid UUID, invalid field, or empty body' })
  @ApiNotFoundResponse({ description: 'Item not found' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateItemDto) {
    return this.itemsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an item by ID' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Item UUID' })
  @ApiOkResponse({ description: 'Item deleted' })
  @ApiBadRequestResponse({ description: 'Invalid UUID' })
  @ApiNotFoundResponse({ description: 'Item not found' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.itemsService.remove(id);
  }
}
