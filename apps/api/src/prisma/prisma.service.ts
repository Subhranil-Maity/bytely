import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../prisma/generated/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

/**
 * Prisma service that extends PrismaClient to handle database connection and queries.
 * Automatically connects to the database on module initialization using the pg adapter.
 */
@Injectable()
export class PrismaService
    extends PrismaClient
    implements OnModuleInit {
    constructor() {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        const adapter = new PrismaPg(pool);
        super({
            adapter,
        });
    }

    /**
     * Connects to the database when the module is initialized.
     */
    async onModuleInit() {
        await this.$connect();
    }
}