import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SyncModule } from './sync/sync.module';
import { CharacterEntity } from './database/entities/character.entity';
import { SyncRunEntity } from './database/entities/sync-run.entity';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [CharacterEntity, SyncRunEntity],
      synchronize: false,
      ssl: false,
    }),
    SyncModule,
  ],
})
export class AppModule {}
