import { DataSource } from 'typeorm';

const isProd = process.env.NODE_ENV === 'production';

export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  username: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  database: process.env.POSTGRES_DB || 'hauska',
  schema: 'public',
  // use this line in case of slow performance
  // entities: [Project, SensorEntity],
  entities: [
    __dirname + '/../context/**/infrastructure/persistence/*.entity{.ts,.js}',
    __dirname + '/../entities/*.entity{.ts,.js}',
  ],
  migrations: ['src/migrations/*.ts'],
  synchronize: !isProd,
  migrationsRun: isProd,
});
