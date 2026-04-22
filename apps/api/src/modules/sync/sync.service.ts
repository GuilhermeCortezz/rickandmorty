import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SyncRunEntity } from '../../database/entities/sync-run.entity';

@Injectable()
export class SyncService {
  constructor(
    @InjectRepository(SyncRunEntity)
    private readonly syncRunsRepository: Repository<SyncRunEntity>,
  ) {}

  async getStatus() {
    const [latestSuccesses, latestAttempts] = await Promise.all([
      this.syncRunsRepository.find({
        where: { status: 'success' },
        order: { startedAt: 'DESC' },
        take: 1,
      }),
      this.syncRunsRepository.find({
        order: { startedAt: 'DESC' },
        take: 1,
      }),
    ]);

    const lastSuccess = latestSuccesses[0] ?? null;
    const lastAttempt = latestAttempts[0] ?? null;

    return {
      lastSyncedAt: lastSuccess?.finishedAt ?? null,
      lastAttempt: lastAttempt
        ? {
            status: lastAttempt.status,
            startedAt: lastAttempt.startedAt,
            finishedAt: lastAttempt.finishedAt,
            recordsUpserted: lastAttempt.recordsUpserted,
            errorMessage: lastAttempt.errorMessage,
          }
        : null,
    };
  }
}
