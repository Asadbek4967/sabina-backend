import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from '../product.entity';

export enum ProductVideoType {
  PRODUCT_REVIEW = 'product_review',
  HOW_TO_USE = 'how_to_use',
  INGREDIENT_EXPLAIN = 'ingredient_explain',
  BEFORE_AFTER = 'before_after',
  PROMOTION = 'promotion',
}

@Entity('product_videos')
@Index(['productId', 'isActive'])
@Index(['productId', 'sortOrder'])
export class ProductVideo {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, (product) => product.videos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ name: 'video_url', type: 'text' })
  videoUrl!: string;

  @Column({ name: 'thumbnail_url', type: 'text', nullable: true })
  thumbnailUrl!: string | null;

  @Column({
    type: 'enum',
    enum: ProductVideoType,
    default: ProductVideoType.PRODUCT_REVIEW,
  })
  type!: ProductVideoType;

  @Column({ name: 'duration_seconds', type: 'int', nullable: true })
  durationSeconds!: number | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}