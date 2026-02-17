import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from './config.service';
import { ConfigResolver } from './config.resolver';
import { OvertimeConfig } from './entities/overtime-config.entity';
import { URSSAFConfig } from './entities/urssaf-config.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([OvertimeConfig, URSSAFConfig]),
  ],
  providers: [ConfigService, ConfigResolver],
  exports: [ConfigService],
})
export class ConfigModule {}
