import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ProductGenderTarget, ProductStatus } from '../product.entity';
import { ProductImageType } from '../entities/product-image.entity';
import { ProductVideoType } from '../entities/product-video.entity';

const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export class CreateProductImageDto {
  @IsString()
  @IsNotEmpty()
  @IsUrl({ require_protocol: true })
  imageUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  altText?: string;

  @IsOptional()
  @IsEnum(ProductImageType)
  type?: ProductImageType = ProductImageType.DETAIL;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isThumbnail?: boolean = false;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isMain?: boolean = false;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number = 0;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean = true;
}

export class CreateProductVideoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @IsString()
  @IsNotEmpty()
  @IsUrl({ require_protocol: true })
  videoUrl!: string;

  @IsOptional()
  @IsString()
  @IsUrl({ require_protocol: true })
  thumbnailUrl?: string;

  @IsOptional()
  @IsEnum(ProductVideoType)
  type?: ProductVideoType = ProductVideoType.PRODUCT_REVIEW;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  durationSeconds?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number = 0;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean = true;
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @Matches(UUID_REGEX)
  categoryId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @IsOptional() @IsString() @MaxLength(200) titleUz?: string;
  @IsOptional() @IsString() @MaxLength(200) titleRu?: string;
  @IsOptional() @IsString() @MaxLength(200) titleEn?: string;
  @IsOptional() @IsString() @MaxLength(200) titleKo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  slug?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  brand!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  countryOfOrigin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  volume?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  skinType?: string;

  @IsOptional()
  @IsEnum(ProductGenderTarget)
  genderTarget?: ProductGenderTarget = ProductGenderTarget.UNISEX;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  shortDescription?: string;

  @IsOptional() @IsString() @MaxLength(7000) description?: string;
  @IsOptional() @IsString() @MaxLength(7000) descriptionUz?: string;
  @IsOptional() @IsString() @MaxLength(7000) descriptionRu?: string;
  @IsOptional() @IsString() @MaxLength(7000) descriptionEn?: string;
  @IsOptional() @IsString() @MaxLength(7000) descriptionKo?: string;

  @IsOptional() @IsString() @MaxLength(4000) benefitsUz?: string;
  @IsOptional() @IsString() @MaxLength(4000) benefitsRu?: string;
  @IsOptional() @IsString() @MaxLength(4000) benefitsEn?: string;
  @IsOptional() @IsString() @MaxLength(4000) benefitsKo?: string;

  @IsOptional() @IsString() @MaxLength(4000) howToUseUz?: string;
  @IsOptional() @IsString() @MaxLength(4000) howToUseRu?: string;
  @IsOptional() @IsString() @MaxLength(4000) howToUseEn?: string;
  @IsOptional() @IsString() @MaxLength(4000) howToUseKo?: string;

  @IsOptional() @IsString() @MaxLength(4000) ingredientsUz?: string;
  @IsOptional() @IsString() @MaxLength(4000) ingredientsRu?: string;
  @IsOptional() @IsString() @MaxLength(4000) ingredientsEn?: string;
  @IsOptional() @IsString() @MaxLength(4000) ingredientsKo?: string;

  @IsOptional() @IsString() @MaxLength(4000) warningUz?: string;
  @IsOptional() @IsString() @MaxLength(4000) warningRu?: string;
  @IsOptional() @IsString() @MaxLength(4000) warningEn?: string;
  @IsOptional() @IsString() @MaxLength(4000) warningKo?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  price!: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  oldPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  discountPercent?: number = 0;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string = 'KRW';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  soldCount?: number = 0;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  thumbnailUrl?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  mainImageUrl?: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  imageUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  reviewCount?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number = 0;

  @IsOptional() @Type(() => Boolean) @IsBoolean() isFeatured?: boolean = false;
  @IsOptional() @Type(() => Boolean) @IsBoolean() isBestSeller?: boolean = false;
  @IsOptional() @Type(() => Boolean) @IsBoolean() isNewArrival?: boolean = false;
  @IsOptional() @Type(() => Boolean) @IsBoolean() isRecommended?: boolean = false;
  @IsOptional() @Type(() => Boolean) @IsBoolean() isActive?: boolean = true;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus = ProductStatus.ACTIVE;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => CreateProductImageDto)
  images?: CreateProductImageDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => CreateProductVideoDto)
  videos?: CreateProductVideoDto[];
}