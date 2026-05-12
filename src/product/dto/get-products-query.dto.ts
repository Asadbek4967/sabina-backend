import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ProductGenderTarget, ProductStatus } from '../product.entity';

const UUID_REGEX =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export class GetProductsQueryDto {
  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @Matches(UUID_REGEX)
  categoryId?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsString()
  @MaxLength(120)
  brand?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeBoolean(value))
  @IsIn(['true', 'false'])
  featured?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeBoolean(value))
  @IsIn(['true', 'false'])
  bestSeller?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeBoolean(value))
  @IsIn(['true', 'false'])
  newArrival?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeBoolean(value))
  @IsIn(['true', 'false'])
  recommended?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeBoolean(value))
  @IsIn(['true', 'false'])
  active?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeLocale(value))
  @IsIn(['uz', 'ru', 'en', 'ko'])
  locale?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeEnum(value))
  @IsEnum(ProductGenderTarget)
  genderTarget?: ProductGenderTarget;

  @IsOptional()
  @Transform(({ value }) => normalizeEnum(value))
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsIn(['newest', 'popular', 'rating', 'price_asc', 'price_desc'])
  sort?: 'newest' | 'popular' | 'rating' | 'price_asc' | 'price_desc';

  @IsOptional()
  @Transform(({ value }) => toNumber(value))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => toNumber(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 50;
}

function normalizeString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.trim();
  return v.length ? v : undefined;
}

function normalizeBoolean(value: unknown): string | undefined {
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value !== 'string') return undefined;
  const v = value.trim().toLowerCase();
  if (v === 'true' || v === 'false') return v;
  return undefined;
}

function normalizeLocale(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.trim().toLowerCase();
  return ['uz', 'ru', 'en', 'ko'].includes(v) ? v : undefined;
}

function normalizeEnum(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.trim().toLowerCase();
  return v.length ? v : undefined;
}

function toNumber(value: unknown): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) ? Math.floor(n) : undefined;
}