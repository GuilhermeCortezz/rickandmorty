import { Controller, Get, Query } from '@nestjs/common';
import { CharactersService } from './characters.service';
import { ListCharactersQueryDto } from './dto/list-characters-query.dto';

@Controller('characters')
export class CharactersController {
  constructor(private readonly charactersService: CharactersService) {}

  @Get()
  list(@Query() query: ListCharactersQueryDto) {
    return this.charactersService.list(query);
  }
}
