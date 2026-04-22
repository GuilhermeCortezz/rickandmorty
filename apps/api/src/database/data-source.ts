import 'dotenv/config';
import { DataSource } from 'typeorm';
import { CharacterEntity } from './entities/character.entity';
import { SyncRunEntity } from './entities/sync-run.entity';

const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [CharacterEntity, SyncRunEntity],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
});

export default dataSource;
