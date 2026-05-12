import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class GetCategoriesQueryDto {
  @IsOptional()
  @IsString()
  parentId?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeBoolean(value))
  @IsIn(['true', 'false'])
  active?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeBoolean(value))
  @IsIn(['true', 'false'])
  leaf?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeLocale(value))
  @IsIn(['uz', 'ru', 'en', 'ko'])
  locale?: string;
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