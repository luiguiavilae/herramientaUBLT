import { Module, Provider } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntrevistaIA } from './entities/entrevista-ia.entity';
import { MensajeEntrevista } from './entities/mensaje-entrevista.entity';
import { EntrevistaOrchestratorService } from './entrevista-orchestrator.service';
import { TranscripcionService } from './transcripcion.service';
import { ResumenService } from './resumen.service';
import { InterviewController } from './interview.controller';
import { EntrevistasController } from './entrevistas.controller';
import { INTERVIEW_LLM_PROVIDER } from './llm/interview-llm-provider.interface';
import { RuleBasedInterviewProvider } from './llm/rule-based-interview.provider';
import { AzureOpenAiInterviewProvider } from './llm/azure-openai-interview.provider';
import { TestLlmEndpointProvider } from './llm/test-endpoint-interview.provider';
import { CONTENT_SAFETY_CHECKER } from './content-safety/content-safety-checker.interface';
import { BasicContentSafetyChecker } from './content-safety/basic-content-safety.checker';
import { AzureContentSafetyChecker } from './content-safety/azure-content-safety.checker';
import { SesionesModule } from '../sesiones/sesiones.module';
import { EstudiosModule } from '../estudios/estudios.module';
import { AuthModule } from '../auth/auth.module';
import { AdminModule } from '../admin/admin.module';

const llmProviderFactory: Provider = {
  provide: INTERVIEW_LLM_PROVIDER,
  useFactory: () => {
    if (process.env.LLM_PROVIDER === 'azure-openai') {
      return new AzureOpenAiInterviewProvider({
        endpoint: process.env.AZURE_OPENAI_ENDPOINT ?? '',
        apiKey: process.env.AZURE_OPENAI_API_KEY ?? '',
        deployment: process.env.AZURE_OPENAI_DEPLOYMENT ?? '',
        apiVersion: process.env.AZURE_OPENAI_API_VERSION ?? '2024-08-01-preview',
      });
    }
    if (process.env.LLM_PROVIDER === 'test-endpoint') {
      return new TestLlmEndpointProvider({ url: process.env.TEST_LLM_ENDPOINT_URL ?? '' });
    }
    return new RuleBasedInterviewProvider();
  },
};

const contentSafetyFactory: Provider = {
  provide: CONTENT_SAFETY_CHECKER,
  useFactory: () => {
    if (process.env.CONTENT_SAFETY_PROVIDER === 'azure') {
      return new AzureContentSafetyChecker({
        endpoint: process.env.AZURE_CONTENT_SAFETY_ENDPOINT ?? '',
        apiKey: process.env.AZURE_CONTENT_SAFETY_API_KEY ?? '',
        apiVersion: process.env.AZURE_CONTENT_SAFETY_API_VERSION ?? '2024-09-01',
        severidadMaximaPermitida: Number(process.env.CONTENT_SAFETY_SEVERIDAD_MAXIMA ?? 4),
      });
    }
    return new BasicContentSafetyChecker();
  },
};

@Module({
  imports: [
    TypeOrmModule.forFeature([EntrevistaIA, MensajeEntrevista]),
    SesionesModule,
    EstudiosModule,
    AuthModule,
    AdminModule,
  ],
  controllers: [InterviewController, EntrevistasController],
  providers: [
    EntrevistaOrchestratorService,
    TranscripcionService,
    ResumenService,
    llmProviderFactory,
    contentSafetyFactory,
  ],
  exports: [EntrevistaOrchestratorService],
})
export class EntrevistasModule {}
