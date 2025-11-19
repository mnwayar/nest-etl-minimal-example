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
import { ContactOrmEntity } from '../crm/entities/contact.orm-entity';

@ApiTags('Contacts')
@Controller('contacts')
export class ContactsController {
  constructor(
    @InjectRepository(ContactOrmEntity)
    private readonly contactRepository: Repository<ContactOrmEntity>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista todos los contactos' })
  findAll() {
    return this.contactRepository.find();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtiene un contacto por ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const contact = await this.contactRepository.findOne({ where: { id } });

    if (!contact) {
      throw new NotFoundException(`Contacto ${id.toString()} no encontrado`);
    }

    return contact;
  }

  @Get(':id/associations')
  @ApiOperation({ summary: 'Devuelve las asociaciones de un contacto' })
  async findAssociations(@Param('id', ParseIntPipe) id: number) {
    const contact = await this.contactRepository.findOne({
      where: { id },
      relations: ['associations', 'associations.company', 'associations.deal'],
    });

    if (!contact) {
      throw new NotFoundException(`Contacto ${id.toString()} no encontrado`);
    }

    return contact.associations;
  }
}
