import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CharacterEntity } from '../../database/entities/character.entity';
import { ListCharactersQueryDto } from './dto/list-characters-query.dto';

@Injectable()
export class CharactersService {
  constructor(
    @InjectRepository(CharacterEntity)
    private readonly charactersRepository: Repository<CharacterEntity>,
  ) {}

  async list(query: ListCharactersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.charactersRepository
      .createQueryBuilder('character')
      .orderBy('character.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    if (query.status) {
      qb.andWhere('character.status = :status', { status: query.status });
    }

    if (query.species) {
      qb.andWhere('LOWER(character.species) = LOWER(:species)', {
        species: query.species,
      });
    }

    if (query.name) {
      qb.andWhere('LOWER(character.name) LIKE LOWER(:name)', {
        name: `%${query.name}%`,
      });
    }

    const [items, total] = await qb.getManyAndCount();

    return {
      data: items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
}
