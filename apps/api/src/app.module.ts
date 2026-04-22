import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharactersModule } from './modules/characters/characters.module';
import { SyncModule } from './modules/sync/sync.module';
import { CharacterEntity } from './database/entities/character.entity';
import { SyncRunEntity } from './database/entities/sync-run.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [CharacterEntity, SyncRunEntity],
      synchronize: false,
      ssl: false,
    }),
    CharactersModule,
    SyncModule,
  ],
})
export class AppModule {}
