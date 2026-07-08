import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * DB_DRIVER=sqlite (default) sostiene el MVP funcionando sin depender de que
 * cumplimiento/infra aprovisionen Azure SQL. Cuando ese aprovisionamiento
 * exista, cambiar DB_DRIVER=mssql y completar DB_HOST/DB_USERNAME/etc — el
 * resto del codigo (entidades, servicios) no cambia, TypeORM abstrae el driver.
 */
function sqliteConfig(): TypeOrmModuleOptions {
  return {
    type: 'better-sqlite3',
    database: process.env.DB_SQLITE_PATH ?? './data/dev.sqlite',
    autoLoadEntities: true,
    synchronize: process.env.DB_SYNCHRONIZE !== 'false',
  };
}

function mssqlConfig(): TypeOrmModuleOptions {
  return {
    type: 'mssql',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 1433),
    username: process.env.DB_USERNAME ?? 'sa',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME ?? 'herramientaublt_dev',
    autoLoadEntities: true,
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    options: {
      encrypt: process.env.DB_ENCRYPT !== 'false',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERT === 'true',
    },
  };
}

export default registerAs('database', (): TypeOrmModuleOptions =>
  (process.env.DB_DRIVER ?? 'sqlite') === 'mssql' ? mssqlConfig() : sqliteConfig(),
);
