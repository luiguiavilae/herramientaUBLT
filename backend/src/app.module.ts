import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import databaseConfig from './config/database.config';
import { AuthModule } from './auth/auth.module';
import { EstudiosModule } from './estudios/estudios.module';
import { SesionesModule } from './sesiones/sesiones.module';
import { ScoringModule } from './scoring/scoring.module';
import { EntrevistasModule } from './entrevistas/entrevistas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [databaseConfig] }),
    TypeOrmModule.forRootAsync({
      useFactory: (config: ReturnType<typeof databaseConfig>) => config,
      inject: [databaseConfig.KEY],
    }),
    AuthModule,
    EstudiosModule,
    SesionesModule,
    ScoringModule,
    EntrevistasModule,
  ],
})
export class AppModule {}
