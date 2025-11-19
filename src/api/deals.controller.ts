import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DealOrmEntity } from '../crm/entities/deal.orm-entity';

@ApiTags('Deals')
@Controller('deals')
export class DealsController {
  constructor(
    @InjectRepository(DealOrmEntity)
    private readonly dealRepository: Repository<DealOrmEntity>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista todos los deals' })
  findAll() {
    return this.dealRepository.find({
      relations: ['contactAssociations', 'contactAssociations.contact'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene un deal por ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const deal = await this.dealRepository.findOne({ where: { id } });

    if (!deal) {
      throw new NotFoundException(`Deal ${id.toString()} no encontrado`);
    }

    return deal;
  }
}
