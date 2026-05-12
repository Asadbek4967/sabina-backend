import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from '../product.entity';

export enum ProductImageType {
  THUMBNAIL = 'thumbnail',
  MAIN = 'main',
  DETAIL = 'detail',
  BEFORE_AFTER = 'before_after',
  INGREDIENT = 'ingredient',
  HOW_TO_USE = 'how_to_use',
}

@Entity('product_images')
@Index(['productId', 'isActive'])
@Index(['productId', 'sortOrder'])
export class ProductImage {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @Column({ name: 'image_url', type: 'text' })
  imageUrl!: string;

  @Column({ name: 'alt_text', type: 'varchar', length: 200, nullable: true })
  altText!: string | null;

  @Column({
    type: 'enum',
    enum: ProductImageType,
    default: ProductImageType.DETAIL,
  })
  type!: ProductImageType;

  @Column({ name: 'is_thumbnail', type: 'boolean', default: false })
  isThumbnail!: boolean;

  @Column({ name: 'is_main', type: 'boolean', default: false })
  isMain!: boolean;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;
}