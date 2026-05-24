import { Module } from "@nestjs/common";
import { CacheService } from "./cache.service";
import { RedisCacheProvider } from "./redis.provider";


@Module({
    providers: [CacheService, RedisCacheProvider],
    exports: [CacheService],
})
export class CacheModule { }