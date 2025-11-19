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
import { CompanyOrmEntity } from '../crm/entities/company.orm-entity';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(
    @InjectRepository(CompanyOrmEntity)
    private readonly companyRepository: Repository<CompanyOrmEntity>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista todas las compañías' })
  findAll() {
    return this.companyRepository.find({
      relations: ['contactAssociations', 'contactAssociations.contact'],
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene una compañía por ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const company = await this.companyRepository.findOne({ where: { id } });

    if (!company) {
      throw new NotFoundException(`Compañía ${id.toString()} no encontrada`);
    }

    return company;
  }
}
