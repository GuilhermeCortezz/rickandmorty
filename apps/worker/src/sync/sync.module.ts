import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharacterEntity } from '../database/entities/character.entity';
import { SyncRunEntity } from '../database/entities/sync-run.entity';
import { SyncService } from './sync.service';

@Module({
  imports: [
    HttpModule,
    TypeOrmModule.forFeature([CharacterEntity, SyncRunEntity]),
  ],
  providers: [SyncService],
})
export class SyncModule {}
