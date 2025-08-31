import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource, DataSourceOptions } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { databaseConfig } from '../config/database.config';

@Injectable()
export class DatabaseInitService implements OnApplicationBootstrap {
  constructor(private dataSource: DataSource) {}

  async onApplicationBootstrap() {
    try {
      // Проверяем соединение
      await this.dataSource.query('SELECT 1');
      console.log('Database connection successful');
    } catch (error) {
      if (error.code === '3D000') { // PostgreSQL код ошибки для отсутствующей базы данных
        console.log('Database does not exist, trying to create...');
        
        // Получаем конфигурацию как PostgresConnectionOptions
        const config = databaseConfig as PostgresConnectionOptions;
        
        // Создаем временное подключение к postgres для создания базы
        const tempDataSource = new DataSource({
          type: 'postgres',
          host: config.host,
          port: config.port,
          username: config.username,
          password: config.password,
          database: 'postgres', // Подключаемся к системной БД postgres
        } as DataSourceOptions);

        try {
          await tempDataSource.initialize();
          
          // Создаем новую базу данных
          await tempDataSource.query(
            `CREATE DATABASE ${config.database}`,
          );
          
          console.log('Database created successfully');
          
          await tempDataSource.destroy();
          
          // Переподключаемся к новой базе данных
          await this.dataSource.initialize();
        } catch (createError) {
          console.error('Failed to create database:', createError);
          throw createError;
        }
      } else {
        console.error('Database connection failed:', error);
        throw error;
      }
    }
  }
}
