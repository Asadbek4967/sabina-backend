import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository, SelectQueryBuilder } from 'typeorm';

import {
  Product,
  ProductGenderTarget,
  ProductStatus,
} from './product.entity';
import {
  ProductImage,
  ProductImageType,
} from './entities/product-image.entity';
import {
  ProductVideo,
  ProductVideoType,
} from './entities/product-video.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';
import { Category } from '../category/category.entity';

type SupportedLocale = 'uz' | 'ru' | 'en' | 'ko';

@Injectable()
export class ProductService {
  private readonly defaultPage = 1;
  private readonly defaultLimit = 50;
  private readonly maxLimit = 100;

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,

    @InjectRepository(ProductVideo)
    private readonly productVideoRepository: Repository<ProductVideo>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async getAll(query: GetProductsQueryDto) {
    const page = this.toSafePage(query.page);
    const limit = this.toSafeLimit(query.limit);
    const locale = this.normalizeLocale(query.locale);

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    this.applySearchFilter(qb, query.search);
    this.applyCategoryFilter(qb, query.categoryId);
    this.applyBrandFilter(qb, query.brand);
    this.applyBooleanFilter(qb, 'product.isFeatured', query.featured);
    this.applyBooleanFilter(qb, 'product.isBestSeller', query.bestSeller);
    this.applyBooleanFilter(qb, 'product.isNewArrival', query.newArrival);
    this.applyBooleanFilter(qb, 'product.isRecommended', query.recommended);
    this.applyBooleanFilter(qb, 'product.isActive', query.active ?? 'true');

    if (query.genderTarget) {
      qb.andWhere('product.genderTarget = :genderTarget', {
        genderTarget: query.genderTarget,
      });
    }

    qb.andWhere('product.status = :status', {
      status: query.status ?? ProductStatus.ACTIVE,
    });

    this.applySort(qb, query.sort);

    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items: items.map((product) => this.toProductListResponse(product, locale)),
      meta: {
        total,
        page,
        limit,
        totalPages: total > 0 ? Math.ceil(total / limit) : 1,
      },
    };
  }

  async getById(id: string, locale?: string) {
    const productId = this.cleanRequiredId(id);

    const product = await this.productRepository.findOne({
      where: { id: productId },
      relations: { category: true },
    });

    if (!product || !product.isActive || product.status !== ProductStatus.ACTIVE) {
      throw new NotFoundException('Product not found');
    }

    const [images, videos, relatedProducts] = await Promise.all([
      this.productImageRepository.find({
        where: { productId, isActive: true },
        order: { sortOrder: 'ASC' },
      }),
      this.productVideoRepository.find({
        where: { productId, isActive: true },
        order: { sortOrder: 'ASC' },
      }),
      this.findRelatedProducts(product, 10),
    ]);

    return this.toProductDetailResponse(
      product,
      images,
      videos,
      relatedProducts,
      this.normalizeLocale(locale),
    );
  }

  async getRelatedProducts(id: string, locale?: string) {
    const productId = this.cleanRequiredId(id);

    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const items = await this.findRelatedProducts(product, 20);
    const safeLocale = this.normalizeLocale(locale);

    return {
      items: items.map((item) => this.toProductListResponse(item, safeLocale)),
    };
  }

  async getProductsByCategory(categoryId: string, query: GetProductsQueryDto) {
    return this.getAll({ ...query, categoryId });
  }

  async create(dto: CreateProductDto) {
    const category = await this.ensureLeafCategory(dto.categoryId);

    const title = this.cleanRequiredText(dto.title, 'Untitled Product');
    const brand = this.cleanRequiredText(dto.brand, 'Unknown Brand');
    const slug = this.resolveSlug(dto.slug, title);

    await this.ensureSlugIsAvailable(slug);

    const normalizedPrice = this.normalizePrice(dto.price);
    const normalizedOldPrice = this.normalizeNullablePrice(dto.oldPrice);

    const product = this.productRepository.create({
      categoryId: category.id,
      title,
      titleUz: this.cleanNullableText(dto.titleUz),
      titleRu: this.cleanNullableText(dto.titleRu),
      titleEn: this.cleanNullableText(dto.titleEn),
      titleKo: this.cleanNullableText(dto.titleKo),
      slug,
      brand,
      countryOfOrigin: this.cleanNullableText(dto.countryOfOrigin),
      volume: this.cleanNullableText(dto.volume),
      skinType: this.cleanNullableText(dto.skinType),
      genderTarget: dto.genderTarget ?? ProductGenderTarget.UNISEX,
      shortDescription: this.cleanNullableText(dto.shortDescription),
      description: this.resolveDescription(dto.description, title, brand),
      descriptionUz: this.cleanNullableText(dto.descriptionUz),
      descriptionRu: this.cleanNullableText(dto.descriptionRu),
      descriptionEn: this.cleanNullableText(dto.descriptionEn),
      descriptionKo: this.cleanNullableText(dto.descriptionKo),
      benefitsUz: this.cleanNullableText(dto.benefitsUz),
      benefitsRu: this.cleanNullableText(dto.benefitsRu),
      benefitsEn: this.cleanNullableText(dto.benefitsEn),
      benefitsKo: this.cleanNullableText(dto.benefitsKo),
      howToUseUz: this.cleanNullableText(dto.howToUseUz),
      howToUseRu: this.cleanNullableText(dto.howToUseRu),
      howToUseEn: this.cleanNullableText(dto.howToUseEn),
      howToUseKo: this.cleanNullableText(dto.howToUseKo),
      ingredientsUz: this.cleanNullableText(dto.ingredientsUz),
      ingredientsRu: this.cleanNullableText(dto.ingredientsRu),
      ingredientsEn: this.cleanNullableText(dto.ingredientsEn),
      ingredientsKo: this.cleanNullableText(dto.ingredientsKo),
      warningUz: this.cleanNullableText(dto.warningUz),
      warningRu: this.cleanNullableText(dto.warningRu),
      warningEn: this.cleanNullableText(dto.warningEn),
      warningKo: this.cleanNullableText(dto.warningKo),
      price: normalizedPrice,
      oldPrice: normalizedOldPrice,
      discountPercent: this.resolveDiscountPercent(
        dto.discountPercent,
        normalizedPrice,
        normalizedOldPrice,
      ),
      currency: this.resolveCurrency(dto.currency),
      stock: this.resolveStock(dto.stock),
      soldCount: this.resolveStock(dto.soldCount),
      thumbnailUrl: this.resolveImageUrl(dto.thumbnailUrl),
      mainImageUrl: this.resolveImageUrl(dto.mainImageUrl),
      rating: this.resolveRating(dto.rating),
      reviewCount: this.resolveReviewCount(dto.reviewCount),
      sortOrder: this.resolveSortOrder(dto.sortOrder),
      isFeatured: dto.isFeatured ?? false,
      isBestSeller: dto.isBestSeller ?? false,
      isNewArrival: dto.isNewArrival ?? false,
      isRecommended: dto.isRecommended ?? false,
      isActive: dto.isActive ?? true,
      status: dto.status ?? ProductStatus.ACTIVE,
    });

    const saved = await this.productRepository.save(product);

    await this.replaceImages(saved.id, dto.images);
    await this.replaceVideos(saved.id, dto.videos);
    await this.syncProductMainMedia(saved.id);

    return this.getById(saved.id, 'en');
  }

  async update(id: string, dto: UpdateProductDto) {
    const productId = this.cleanRequiredId(id);

    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (dto.categoryId !== undefined) {
      const category = await this.ensureLeafCategory(dto.categoryId);
      product.categoryId = category.id;
    }

    if (dto.title !== undefined) {
      product.title = this.cleanRequiredText(dto.title, product.title);
    }

    if (dto.slug !== undefined) {
      product.slug = this.resolveSlug(dto.slug, product.title);
      await this.ensureSlugIsAvailable(product.slug, product.id);
    }

    if (dto.titleUz !== undefined) product.titleUz = this.cleanNullableText(dto.titleUz);
    if (dto.titleRu !== undefined) product.titleRu = this.cleanNullableText(dto.titleRu);
    if (dto.titleEn !== undefined) product.titleEn = this.cleanNullableText(dto.titleEn);
    if (dto.titleKo !== undefined) product.titleKo = this.cleanNullableText(dto.titleKo);

    if (dto.brand !== undefined) product.brand = this.cleanRequiredText(dto.brand, product.brand);
    if (dto.countryOfOrigin !== undefined) product.countryOfOrigin = this.cleanNullableText(dto.countryOfOrigin);
    if (dto.volume !== undefined) product.volume = this.cleanNullableText(dto.volume);
    if (dto.skinType !== undefined) product.skinType = this.cleanNullableText(dto.skinType);
    if (dto.genderTarget !== undefined) product.genderTarget = dto.genderTarget;

    if (dto.shortDescription !== undefined) product.shortDescription = this.cleanNullableText(dto.shortDescription);

    if (dto.description !== undefined) {
      product.description = this.resolveDescription(dto.description, product.title, product.brand);
    }

    if (dto.descriptionUz !== undefined) product.descriptionUz = this.cleanNullableText(dto.descriptionUz);
    if (dto.descriptionRu !== undefined) product.descriptionRu = this.cleanNullableText(dto.descriptionRu);
    if (dto.descriptionEn !== undefined) product.descriptionEn = this.cleanNullableText(dto.descriptionEn);
    if (dto.descriptionKo !== undefined) product.descriptionKo = this.cleanNullableText(dto.descriptionKo);

    if (dto.benefitsUz !== undefined) product.benefitsUz = this.cleanNullableText(dto.benefitsUz);
    if (dto.benefitsRu !== undefined) product.benefitsRu = this.cleanNullableText(dto.benefitsRu);
    if (dto.benefitsEn !== undefined) product.benefitsEn = this.cleanNullableText(dto.benefitsEn);
    if (dto.benefitsKo !== undefined) product.benefitsKo = this.cleanNullableText(dto.benefitsKo);

    if (dto.howToUseUz !== undefined) product.howToUseUz = this.cleanNullableText(dto.howToUseUz);
    if (dto.howToUseRu !== undefined) product.howToUseRu = this.cleanNullableText(dto.howToUseRu);
    if (dto.howToUseEn !== undefined) product.howToUseEn = this.cleanNullableText(dto.howToUseEn);
    if (dto.howToUseKo !== undefined) product.howToUseKo = this.cleanNullableText(dto.howToUseKo);

    if (dto.ingredientsUz !== undefined) product.ingredientsUz = this.cleanNullableText(dto.ingredientsUz);
    if (dto.ingredientsRu !== undefined) product.ingredientsRu = this.cleanNullableText(dto.ingredientsRu);
    if (dto.ingredientsEn !== undefined) product.ingredientsEn = this.cleanNullableText(dto.ingredientsEn);
    if (dto.ingredientsKo !== undefined) product.ingredientsKo = this.cleanNullableText(dto.ingredientsKo);

    if (dto.warningUz !== undefined) product.warningUz = this.cleanNullableText(dto.warningUz);
    if (dto.warningRu !== undefined) product.warningRu = this.cleanNullableText(dto.warningRu);
    if (dto.warningEn !== undefined) product.warningEn = this.cleanNullableText(dto.warningEn);
    if (dto.warningKo !== undefined) product.warningKo = this.cleanNullableText(dto.warningKo);

    if (dto.price !== undefined) product.price = this.normalizePrice(dto.price);
    if (dto.oldPrice !== undefined) product.oldPrice = this.normalizeNullablePrice(dto.oldPrice);

    if (dto.discountPercent !== undefined || dto.price !== undefined || dto.oldPrice !== undefined) {
      product.discountPercent = this.resolveDiscountPercent(
        dto.discountPercent,
        Number(product.price),
        product.oldPrice === null ? null : Number(product.oldPrice),
      );
    }

    if (dto.currency !== undefined) product.currency = this.resolveCurrency(dto.currency);
    if (dto.stock !== undefined) product.stock = this.resolveStock(dto.stock);
    if (dto.soldCount !== undefined) product.soldCount = this.resolveStock(dto.soldCount);
    if (dto.thumbnailUrl !== undefined) product.thumbnailUrl = this.resolveImageUrl(dto.thumbnailUrl);
    if (dto.mainImageUrl !== undefined) product.mainImageUrl = this.resolveImageUrl(dto.mainImageUrl);
    if (dto.rating !== undefined) product.rating = this.resolveRating(dto.rating);
    if (dto.reviewCount !== undefined) product.reviewCount = this.resolveReviewCount(dto.reviewCount);
    if (dto.sortOrder !== undefined) product.sortOrder = this.resolveSortOrder(dto.sortOrder);
    if (dto.isFeatured !== undefined) product.isFeatured = dto.isFeatured;
    if (dto.isBestSeller !== undefined) product.isBestSeller = dto.isBestSeller;
    if (dto.isNewArrival !== undefined) product.isNewArrival = dto.isNewArrival;
    if (dto.isRecommended !== undefined) product.isRecommended = dto.isRecommended;
    if (dto.isActive !== undefined) product.isActive = dto.isActive;
    if (dto.status !== undefined) product.status = dto.status;

    await this.productRepository.save(product);

    if (dto.images !== undefined) await this.replaceImages(product.id, dto.images);
    if (dto.videos !== undefined) await this.replaceVideos(product.id, dto.videos);

    await this.syncProductMainMedia(product.id);

    return this.getById(product.id, 'en');
  }

  async remove(id: string) {
    const productId = this.cleanRequiredId(id);

    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) throw new NotFoundException('Product not found');

    product.status = ProductStatus.ARCHIVED;
    product.isActive = false;

    await this.productRepository.save(product);

    return {
      success: true,
      message: 'Product archived successfully',
    };
  }

  private async findRelatedProducts(product: Product, limit: number) {
    return this.productRepository.find({
      where: {
        id: Not(product.id),
        categoryId: product.categoryId,
        isActive: true,
        status: ProductStatus.ACTIVE,
      },
      order: {
        isBestSeller: 'DESC',
        isRecommended: 'DESC',
        rating: 'DESC',
        soldCount: 'DESC',
        createdAt: 'DESC',
      },
      take: limit,
      relations: { category: true },
    });
  }

  private async replaceImages(
    productId: string,
    images?: CreateProductDto['images'] | UpdateProductDto['images'],
  ) {
    if (images === undefined) return;

    await this.productImageRepository.delete({ productId });

    const cleanImages = images
      .map((image, index) => ({
        imageUrl: this.cleanRequiredText(image.imageUrl, ''),
        altText: this.cleanNullableText(image.altText),
        type: image.type ?? ProductImageType.DETAIL,
        isThumbnail: image.isThumbnail ?? index === 0,
        isMain: image.isMain ?? index === 0,
        sortOrder: this.resolveSortOrder(image.sortOrder ?? index),
        isActive: image.isActive ?? true,
      }))
      .filter((image) => image.imageUrl.length > 0);

    if (cleanImages.length === 0) return;

    if (!cleanImages.some((image) => image.isThumbnail)) {
      cleanImages[0].isThumbnail = true;
    }

    if (!cleanImages.some((image) => image.isMain)) {
      cleanImages[0].isMain = true;
    }

    const entities = cleanImages.map((image) =>
      this.productImageRepository.create({
        productId,
        imageUrl: image.imageUrl,
        altText: image.altText,
        type: image.type,
        isThumbnail: image.isThumbnail,
        isMain: image.isMain,
        sortOrder: image.sortOrder,
        isActive: image.isActive,
      }),
    );

    await this.productImageRepository.save(entities);
  }

  private async replaceVideos(
    productId: string,
    videos?: CreateProductDto['videos'] | UpdateProductDto['videos'],
  ) {
    if (videos === undefined) return;

    await this.productVideoRepository.delete({ productId });

    const cleanVideos = videos
      .map((video, index) => ({
        title: this.cleanRequiredText(video.title, 'Product video'),
        videoUrl: this.cleanRequiredText(video.videoUrl, ''),
        thumbnailUrl: this.cleanNullableText(video.thumbnailUrl),
        type: video.type ?? ProductVideoType.PRODUCT_REVIEW,
        durationSeconds:
          video.durationSeconds === undefined ? null : this.resolveSortOrder(video.durationSeconds),
        sortOrder: this.resolveSortOrder(video.sortOrder ?? index),
        isActive: video.isActive ?? true,
      }))
      .filter((video) => video.videoUrl.length > 0);

    if (cleanVideos.length === 0) return;

    const entities = cleanVideos.map((video) =>
      this.productVideoRepository.create({
        productId,
        title: video.title,
        videoUrl: video.videoUrl,
        thumbnailUrl: video.thumbnailUrl,
        type: video.type,
        durationSeconds: video.durationSeconds,
        sortOrder: video.sortOrder,
        isActive: video.isActive,
      }),
    );

    await this.productVideoRepository.save(entities);
  }

  private async syncProductMainMedia(productId: string) {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) return;

    const [thumbnail, main] = await Promise.all([
      this.productImageRepository.findOne({
        where: { productId, isActive: true, isThumbnail: true },
        order: { sortOrder: 'ASC' },
      }),
      this.productImageRepository.findOne({
        where: { productId, isActive: true, isMain: true },
        order: { sortOrder: 'ASC' },
      }),
    ]);

    let changed = false;

    if (!product.thumbnailUrl && thumbnail?.imageUrl) {
      product.thumbnailUrl = thumbnail.imageUrl;
      changed = true;
    }

    if (!product.mainImageUrl && main?.imageUrl) {
      product.mainImageUrl = main.imageUrl;
      changed = true;
    }

    if (changed) await this.productRepository.save(product);
  }

  private async ensureLeafCategory(categoryId: string) {
    const safeCategoryId = this.cleanRequiredId(categoryId);

    const category = await this.categoryRepository.findOne({
      where: { id: safeCategoryId },
    });

    if (!category) throw new BadRequestException('Category not found');
    if (!category.isActive) throw new BadRequestException('Category is inactive');

    if (!category.isLeaf) {
      throw new BadRequestException('Products can only be assigned to leaf categories');
    }

    return category;
  }

  private async ensureSlugIsAvailable(slug: string, currentProductId?: string) {
    const existing = await this.productRepository.findOne({
      where: currentProductId ? { slug, id: Not(currentProductId) } : { slug },
    });

    if (existing) throw new BadRequestException('Slug already exists');
  }

  private applySearchFilter(qb: SelectQueryBuilder<Product>, search?: string) {
    const safeSearch = search?.trim();
    if (!safeSearch) return;

    qb.andWhere(
      `(
        product.title ILIKE :search
        OR product.titleUz ILIKE :search
        OR product.titleRu ILIKE :search
        OR product.titleEn ILIKE :search
        OR product.titleKo ILIKE :search
        OR product.brand ILIKE :search
        OR product.description ILIKE :search
        OR product.slug ILIKE :search
      )`,
      { search: `%${safeSearch}%` },
    );
  }

  private applyCategoryFilter(qb: SelectQueryBuilder<Product>, categoryId?: string) {
    const safeCategoryId = categoryId?.trim();
    if (!safeCategoryId) return;

    qb.andWhere('product.categoryId = :categoryId', {
      categoryId: safeCategoryId,
    });
  }

  private applyBrandFilter(qb: SelectQueryBuilder<Product>, brand?: string) {
    const safeBrand = brand?.trim();
    if (!safeBrand) return;

    qb.andWhere('product.brand ILIKE :brand', {
      brand: `%${safeBrand}%`,
    });
  }

  private applyBooleanFilter(
    qb: SelectQueryBuilder<Product>,
    column: string,
    value?: string | boolean,
  ) {
    const parsed = this.parseBooleanQuery(value);
    if (parsed === null) return;

    const parameterName = column.split('.').pop() ?? 'flag';

    qb.andWhere(`${column} = :${parameterName}`, {
      [parameterName]: parsed,
    });
  }

  private applySort(qb: SelectQueryBuilder<Product>, sort?: string) {
    if (sort === 'popular') {
      qb.orderBy('product.soldCount', 'DESC')
        .addOrderBy('product.reviewCount', 'DESC')
        .addOrderBy('product.rating', 'DESC');
      return;
    }

    if (sort === 'rating') {
      qb.orderBy('product.rating', 'DESC')
        .addOrderBy('product.reviewCount', 'DESC');
      return;
    }

    if (sort === 'price_asc') {
      qb.orderBy('product.price', 'ASC');
      return;
    }

    if (sort === 'price_desc') {
      qb.orderBy('product.price', 'DESC');
      return;
    }

    qb.orderBy('product.sortOrder', 'ASC')
      .addOrderBy('product.createdAt', 'DESC');
  }

  private parseBooleanQuery(value?: string | boolean): boolean | null {
    if (value === undefined || value === null) return null;
    if (typeof value === 'boolean') return value;

    const normalized = value.trim().toLowerCase();

    if (normalized === 'true') return true;
    if (normalized === 'false') return false;

    return null;
  }

  private toSafePage(value?: string | number): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return this.defaultPage;
    return Math.max(1, Math.floor(parsed));
  }

  private toSafeLimit(value?: string | number): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return this.defaultLimit;
    return Math.min(this.maxLimit, Math.max(1, Math.floor(parsed)));
  }

  private cleanRequiredId(value: string | undefined | null): string {
    const safe = value?.trim();
    if (!safe) throw new BadRequestException('Invalid id');
    return safe;
  }

  private cleanRequiredText(value: string | undefined | null, fallback: string): string {
    const safe = value?.trim();
    return safe && safe.length > 0 ? safe : fallback;
  }

  private cleanNullableText(value?: string | null): string | null {
    const safe = value?.trim();
    return safe && safe.length > 0 ? safe : null;
  }

  private resolveSlug(slug: string | undefined | null, title: string): string {
    const source = slug?.trim() || title;
    const resolved = this.slugify(source);

    if (!resolved) throw new BadRequestException('Invalid product slug');

    return resolved;
  }

  private slugify(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replace(/['"]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');
  }

  private resolveDescription(
    description: string | undefined | null,
    title: string,
    brand: string,
  ): string {
    const safeDescription = description?.trim();

    if (safeDescription) return safeDescription;

    return `${brand} ${title} is a carefully selected beauty product designed for a clean and professional daily beauty routine.`;
  }

  private normalizePrice(value: number | undefined | null): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.floor(parsed));
  }

  private normalizeNullablePrice(value: number | undefined | null): number | null {
    if (value === undefined || value === null) return null;

    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return null;

    const normalized = Math.max(0, Math.floor(parsed));
    return normalized > 0 ? normalized : null;
  }

  private resolveDiscountPercent(
    discountPercent: number | undefined | null,
    price: number,
    oldPrice: number | null,
  ): number {
    if (discountPercent !== undefined && discountPercent !== null) {
      return Math.min(100, Math.max(0, Math.floor(Number(discountPercent))));
    }

    if (oldPrice && oldPrice > price && price > 0) {
      return Math.round(((oldPrice - price) / oldPrice) * 100);
    }

    return 0;
  }

  private resolveCurrency(currency?: string | null): string {
    const safeCurrency = currency?.trim().toUpperCase();
    return safeCurrency && safeCurrency.length > 0 ? safeCurrency : 'KRW';
  }

  private resolveStock(stock?: number | null): number {
    const parsed = Number(stock);
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.floor(parsed));
  }

  private resolveImageUrl(imageUrl?: string | null): string | null {
    const safeImageUrl = imageUrl?.trim();
    return safeImageUrl && safeImageUrl.length > 0 ? safeImageUrl : null;
  }

  private resolveRating(rating?: number | null): number {
    const parsed = Number(rating);
    if (!Number.isFinite(parsed)) return 0;
    return Math.min(5, Math.max(0, parsed));
  }

  private resolveReviewCount(reviewCount?: number | null): number {
    const parsed = Number(reviewCount);
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.floor(parsed));
  }

  private resolveSortOrder(sortOrder?: number | null): number {
    const parsed = Number(sortOrder);
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.floor(parsed));
  }

  private normalizeLocale(locale?: string): SupportedLocale {
    const normalized = locale?.trim().toLowerCase();

    if (normalized === 'uz' || normalized === 'ru' || normalized === 'ko' || normalized === 'en') {
      return normalized;
    }

    return 'en';
  }

  private resolveLocalizedValue(
    product: Product,
    field: 'title' | 'description' | 'benefits' | 'howToUse' | 'ingredients' | 'warning',
    locale: SupportedLocale,
  ): string | null {
    if (field === 'title') {
      if (locale === 'uz') return product.titleUz ?? product.title;
      if (locale === 'ru') return product.titleRu ?? product.title;
      if (locale === 'ko') return product.titleKo ?? product.title;
      return product.titleEn ?? product.title;
    }

    const sourceMap = {
      description: {
        uz: product.descriptionUz,
        ru: product.descriptionRu,
        en: product.descriptionEn,
        ko: product.descriptionKo,
        fallback: product.description,
      },
      benefits: {
        uz: product.benefitsUz,
        ru: product.benefitsRu,
        en: product.benefitsEn,
        ko: product.benefitsKo,
        fallback: null,
      },
      howToUse: {
        uz: product.howToUseUz,
        ru: product.howToUseRu,
        en: product.howToUseEn,
        ko: product.howToUseKo,
        fallback: null,
      },
      ingredients: {
        uz: product.ingredientsUz,
        ru: product.ingredientsRu,
        en: product.ingredientsEn,
        ko: product.ingredientsKo,
        fallback: null,
      },
      warning: {
        uz: product.warningUz,
        ru: product.warningRu,
        en: product.warningEn,
        ko: product.warningKo,
        fallback: null,
      },
    } as const;

    const source = sourceMap[field];

    if (locale === 'uz') return source.uz ?? source.fallback;
    if (locale === 'ru') return source.ru ?? source.fallback;
    if (locale === 'ko') return source.ko ?? source.fallback;

    return source.en ?? source.fallback;
  }

  private toCategoryResponse(category?: Category | null) {
    if (!category) return null;

    return {
      id: category.id,
      slug: category.slug,
      nameUz: category.nameUz,
      nameRu: category.nameRu,
      nameEn: category.nameEn,
      nameKo: category.nameKo,
      isLeaf: category.isLeaf,
    };
  }

  private toProductListResponse(product: Product, locale: SupportedLocale) {
    return {
      id: product.id,
      categoryId: product.categoryId,
      slug: product.slug,
      brand: product.brand,
      title: this.resolveLocalizedValue(product, 'title', locale),
      shortDescription: product.shortDescription,
      countryOfOrigin: product.countryOfOrigin,
      volume: product.volume,
      skinType: product.skinType,
      genderTarget: product.genderTarget,
      price: Number(product.price),
      oldPrice: product.oldPrice !== null ? Number(product.oldPrice) : null,
      discountPercent: product.discountPercent,
      currency: product.currency,
      stock: product.stock,
      soldCount: product.soldCount,
      thumbnailUrl: product.thumbnailUrl ?? product.mainImageUrl,
      mainImageUrl: product.mainImageUrl ?? product.thumbnailUrl,
      rating: Number(product.rating),
      reviewCount: product.reviewCount,
      isFeatured: product.isFeatured,
      isBestSeller: product.isBestSeller,
      isNewArrival: product.isNewArrival,
      isRecommended: product.isRecommended,
      status: product.status,
      isActive: product.isActive,
      category: this.toCategoryResponse(product.category),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private toProductDetailResponse(
    product: Product,
    images: ProductImage[],
    videos: ProductVideo[],
    relatedProducts: Product[],
    locale: SupportedLocale,
  ) {
    return {
      ...this.toProductListResponse(product, locale),
      localized: {
        title: this.resolveLocalizedValue(product, 'title', locale),
        description: this.resolveLocalizedValue(product, 'description', locale),
        benefits: this.resolveLocalizedValue(product, 'benefits', locale),
        howToUse: this.resolveLocalizedValue(product, 'howToUse', locale),
        ingredients: this.resolveLocalizedValue(product, 'ingredients', locale),
        warning: this.resolveLocalizedValue(product, 'warning', locale),
      },
      description: product.description,
      sortOrder: product.sortOrder,
      images: images.map((image) => ({
        id: image.id,
        imageUrl: image.imageUrl,
        altText: image.altText,
        type: image.type,
        isThumbnail: image.isThumbnail,
        isMain: image.isMain,
        sortOrder: image.sortOrder,
      })),
      videos: videos.map((video) => ({
        id: video.id,
        title: video.title,
        videoUrl: video.videoUrl,
        thumbnailUrl: video.thumbnailUrl,
        type: video.type,
        durationSeconds: video.durationSeconds,
        sortOrder: video.sortOrder,
      })),
      relatedProducts: relatedProducts.map((item) =>
        this.toProductListResponse(item, locale),
      ),
    };
  }
}