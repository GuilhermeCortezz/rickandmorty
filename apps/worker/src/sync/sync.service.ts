import { HttpService } from '@nestjs/axios';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';
import { CharacterEntity } from '../database/entities/character.entity';
import { SyncRunEntity } from '../database/entities/sync-run.entity';
import { RickAndMortyCharacter, RickAndMortyPage } from './types';

@Injectable()
export class SyncService implements OnModuleInit {
  private readonly logger = new Logger(SyncService.name);
  private syncRunning = false;

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(CharacterEntity)
    private readonly charactersRepository: Repository<CharacterEntity>,
    @InjectRepository(SyncRunEntity)
    private readonly syncRunsRepository: Repository<SyncRunEntity>,
  ) {}

  async onModuleInit() {
    await this.syncAllCharacters();
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async scheduledSync() {
    await this.syncAllCharacters();
  }

  private async syncAllCharacters() {
    if (this.syncRunning) {
      this.logger.warn('Sync already running, skipping this execution.');
      return;
    }

    this.syncRunning = true;
    const startedAt = new Date();

    try {
      const rows = await this.fetchAllCharacters();
      const sanitized = rows.map((row) => this.sanitizeCharacter(row));

      let upsertedCount = 0;
      const batchSize = 200;
      for (let index = 0; index < sanitized.length; index += batchSize) {
        const chunk = sanitized.slice(index, index + batchSize);
        await this.charactersRepository.upsert(chunk, ['externalId']);
        upsertedCount += chunk.length;
      }

      await this.syncRunsRepository.save({
        status: 'success',
        startedAt,
        finishedAt: new Date(),
        recordsUpserted: upsertedCount,
      });

      this.logger.log(`Sync finished successfully. Upserted: ${upsertedCount}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown sync error occurred';

      await this.syncRunsRepository.save({
        status: 'failed',
        startedAt,
        finishedAt: new Date(),
        recordsUpserted: 0,
        errorMessage: message,
      });

      this.logger.error(`Sync failed: ${message}`);
    } finally {
      this.syncRunning = false;
    }
  }

  private async fetchAllCharacters() {
    const firstPage = await this.fetchPage(1);
    const allResults = [...firstPage.results];

    for (let page = 2; page <= firstPage.info.pages; page += 1) {
      const current = await this.fetchPage(page);
      allResults.push(...current.results);
    }

    return allResults;
  }

  private async fetchPage(
    page: number,
    attempt = 1,
  ): Promise<RickAndMortyPage> {
    const maxRetries = 5;

    try {
      const response = await firstValueFrom(
        this.httpService.get<RickAndMortyPage>(
          `https://rickandmortyapi.com/api/character?page=${page}`,
          {
            timeout: 15000,
          },
        ),
      );

      return response.data;
    } catch (error: unknown) {
      const status =
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof error.response === 'object' &&
        error.response !== null &&
        'status' in error.response
          ? Number(error.response.status)
          : null;

      const retryAfterHeader =
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof error.response === 'object' &&
        error.response !== null &&
        'headers' in error.response &&
        typeof error.response.headers === 'object' &&
        error.response.headers !== null &&
        'retry-after' in error.response.headers
          ? Number(error.response.headers['retry-after'])
          : null;

      const isTransient = status === 429 || status === 502 || status === 503;

      if (isTransient && attempt <= maxRetries) {
        const delayMs = retryAfterHeader
          ? retryAfterHeader * 1000
          : Math.min(30000, 1000 * 2 ** attempt);

        this.logger.warn(
          `Transient error on page ${page} (status: ${status}). Retry ${attempt}/${maxRetries} in ${delayMs}ms`,
        );

        await this.sleep(delayMs);
        return this.fetchPage(page, attempt + 1);
      }

      throw error;
    }
  }

  private sanitizeCharacter(character: RickAndMortyCharacter) {
    return {
      externalId: character.id,
      name: character.name,
      status: character.status || null,
      species: character.species || null,
      gender: character.gender || null,
      originName: character.origin?.name || null,
      imageUrl: character.image || null,
      apiCreatedAt: character.created ? new Date(character.created) : null,
      sourceUpdatedAt: new Date(),
    };
  }

  private sleep(ms: number) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }
}
