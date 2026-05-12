import 'dotenv/config';
import { DataSource } from 'typeorm';

import { User } from '../users/user.entity';
import { Category } from '../category/category.entity';
import { Product } from '../product/product.entity';
import { ProductImage } from '../product/entities/product-image.entity';
import { ProductVideo } from '../product/entities/product-video.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [User, Category, Product, ProductImage, ProductVideo],
  synchronize: false,
  ssl: {
    rejectUnauthorized: false,
  },
});