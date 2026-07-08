import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hallazgo } from './entities/hallazgo.entity';
import { Tag } from './entities/tag.entity';
import { InsightsService } from './insights.service';
import { InsightsController } from './insights.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Hallazgo, Tag]), AuthModule],
  controllers: [InsightsController],
  providers: [InsightsService],
  exports: [InsightsService],
})
export class InsightsModule {}
