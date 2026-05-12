import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateCategoryDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  slug?: string;

  @IsString()
  @MaxLength(120)
  nameUz!: string;

  @IsString()
  @MaxLength(120)
  nameRu!: string;

  @IsString()
  @MaxLength(120)
  nameEn!: string;

  @IsString()
  @MaxLength(120)
  nameKo!: string;

  @IsOptional()
  @IsString()
  @IsUrl({ require_protocol: true })
  iconUrl?: string;

  @IsOptional()
  @IsString()
  @IsUrl({ require_protocol: true })
  bannerUrl?: string;

  @IsOptional()
  @IsString()
  parentId?: string;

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