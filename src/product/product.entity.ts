import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from '../category/category.entity';
import { ProductImage } from './entities/product-image.entity';
import { ProductVideo } from './entities/product-video.entity';

export enum ProductGenderTarget {
  WOMEN = 'women',
  MEN = 'men',
  UNISEX = 'unisex',
  KIDS = 'kids',
}

export enum ProductStatus {
  ACTIVE = 'active',
  DRAFT = 'draft',
  OUT_OF_STOCK = 'out_of_stock',
  ARCHIVED = 'archived',
}

@Entity('products')
@Index(['categoryId', 'status'])
@Index(['slug'], { unique: true })
@Index(['brand', 'status'])
@Index(['isFeatured', 'status'])
@Index(['isBestSeller', 'status'])
@Index(['isNewArrival', 'status'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'category_id', type: 'uuid' })
  categoryId!: string;

  @ManyToOne(() => Category, (category) => category.products, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category!: Category;

  // BASIC INFO
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ name: 'title_uz', type: 'varchar', length: 200, nullable: true })
  titleUz!: string | null;

  @Column({ name: 'title_ru', type: 'varchar', length: 200, nullable: true })
  titleRu!: string | null;

  @Column({ name: 'title_en', type: 'varchar', length: 200, nullable: true })
  titleEn!: string | null;

  @Column({ name: 'title_ko', type: 'varchar', length: 200, nullable: true })
  titleKo!: string | null;

  @Column({ type: 'varchar', length: 220, unique: true })
  slug!: string;

  @Column({ type: 'varchar', length: 120 })
  brand!: string;

  @Column({ name: 'country_of_origin', type: 'varchar', length: 80, nullable: true })
  countryOfOrigin!: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  volume!: string | null;

  @Column({ name: 'skin_type', type: 'varchar', length: 150, nullable: true })
  skinType!: string | null;

  @Column({
    name: 'gender_target',
    type: 'enum',
    enum: ProductGenderTarget,
    default: ProductGenderTarget.UNISEX,
  })
  genderTarget!: ProductGenderTarget;

  // DESCRIPTION
  @Column({ name: 'short_description', type: 'text', nullable: true })
  shortDescription!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'description_uz', type: 'text', nullable: true })
  descriptionUz!: string | null;

  @Column({ name: 'description_ru', type: 'text', nullable: true })
  descriptionRu!: string | null;

  @Column({ name: 'description_en', type: 'text', nullable: true })
  descriptionEn!: string | null;

  @Column({ name: 'description_ko', type: 'text', nullable: true })
  descriptionKo!: string | null;

  // BENEFITS
  @Column({ name: 'benefits_uz', type: 'text', nullable: true })
  benefitsUz!: string | null;

  @Column({ name: 'benefits_ru', type: 'text', nullable: true })
  benefitsRu!: string | null;

  @Column({ name: 'benefits_en', type: 'text', nullable: true })
  benefitsEn!: string | null;

  @Column({ name: 'benefits_ko', type: 'text', nullable: true })
  benefitsKo!: string | null;

  // HOW TO USE
  @Column({ name: 'how_to_use_uz', type: 'text', nullable: true })
  howToUseUz!: string | null;

  @Column({ name: 'how_to_use_ru', type: 'text', nullable: true })
  howToUseRu!: string | null;

  @Column({ name: 'how_to_use_en', type: 'text', nullable: true })
  howToUseEn!: string | null;

  @Column({ name: 'how_to_use_ko', type: 'text', nullable: true })
  howToUseKo!: string | null;

  // INGREDIENTS
  @Column({ name: 'ingredients_uz', type: 'text', nullable: true })
  ingredientsUz!: string | null;

  @Column({ name: 'ingredients_ru', type: 'text', nullable: true })
  ingredientsRu!: string | null;

  @Column({ name: 'ingredients_en', type: 'text', nullable: true })
  ingredientsEn!: string | null;

  @Column({ name: 'ingredients_ko', type: 'text', nullable: true })
  ingredientsKo!: string | null;

  // WARNING
  @Column({ name: 'warning_uz', type: 'text', nullable: true })
  warningUz!: string | null;

  @Column({ name: 'warning_ru', type: 'text', nullable: true })
  warningRu!: string | null;

  @Column({ name: 'warning_en', type: 'text', nullable: true })
  warningEn!: string | null;

  @Column({ name: 'warning_ko', type: 'text', nullable: true })
  warningKo!: string | null;

  // PRICE
  @Column({ type: 'int', default: 0 })
  price!: number;

  @Column({ name: 'old_price', type: 'int', nullable: true })
  oldPrice!: number | null;

  @Column({ name: 'discount_percent', type: 'int', default: 0 })
  discountPercent!: number;

  @Column({ type: 'varchar', length: 10, default: 'KRW' })
  currency!: string;

  // STOCK
  @Column({ type: 'int', default: 0 })
  stock!: number;

  @Column({ name: 'sold_count', type: 'int', default: 0 })
  soldCount!: number;

  // MEDIA SHORTCUT
  @Column({ name: 'thumbnail_url', type: 'text', nullable: true })
  thumbnailUrl!: string | null;

  @Column({ name: 'main_image_url', type: 'text', nullable: true })
  mainImageUrl!: string | null;

  // RATING
  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating!: number;

  @Column({ name: 'review_count', type: 'int', default: 0 })
  reviewCount!: number;

  // FLAGS
  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured!: boolean;

  @Column({ name: 'is_best_seller', type: 'boolean', default: false })
  isBestSeller!: boolean;

  @Column({ name: 'is_new_arrival', type: 'boolean', default: false })
  isNewArrival!: boolean;

  @Column({ name: 'is_recommended', type: 'boolean', default: false })
  isRecommended!: boolean;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ACTIVE,
  })
  status!: ProductStatus;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  // RELATIONS
  @OneToMany(() => ProductImage, (image) => image.product, {
    cascade: true,
  })
  images!: ProductImage[];

  @OneToMany(() => ProductVideo, (video) => video.product, {
    cascade: true,
  })
  videos!: ProductVideo[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}