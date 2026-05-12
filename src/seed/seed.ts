import { AppDataSource } from '../database/data-source';
import { Category } from '../category/category.entity';
import {
  Product,
  ProductGenderTarget,
  ProductStatus,
} from '../product/product.entity';
import {
  ProductImage,
  ProductImageType,
} from '../product/entities/product-image.entity';
import {
  ProductVideo,
  ProductVideoType,
} from '../product/entities/product-video.entity';
import { categorySeeds } from './data/categories.seed';

type RealProductSeed = {
  brand: string;
  title: string;
  categorySlug: string;
  price: number;
  volume: string;
  skinType: string;
  imageIndex: number;
};

type ExpandedProductSeed = RealProductSeed & {
  index: number;
};

const videoBase = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

const productImages = [
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1580870069867-74c57ee1bb07?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1585232351009-aa87416fca90?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1631730359585-38a4935cbec4?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1595341595379-cf1cd0fb7fb3?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1617897903246-719242758050?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1608979048467-6194dabc6a3d?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1619451427882-6aaaded0cc61?q=80&w=1200&auto=format&fit=crop',
];

const realProducts: RealProductSeed[] = [
  { brand: 'COSRX', title: 'Advanced Snail 96 Mucin Power Essence', categorySlug: 'serum-ampoule', price: 14500, volume: '100ml', skinType: 'Dry, Sensitive, All skin types', imageIndex: 0 },
  { brand: 'Torriden', title: 'DIVE-IN Hyaluronic Acid Serum', categorySlug: 'serum-ampoule', price: 16500, volume: '50ml', skinType: 'Dry, Dehydrated, Sensitive', imageIndex: 1 },
  { brand: 'Beauty of Joseon', title: 'Glow Serum Propolis Niacinamide', categorySlug: 'serum-ampoule', price: 12900, volume: '30ml', skinType: 'Dull, Oily, Combination', imageIndex: 2 },
  { brand: 'Skin1004', title: 'Madagascar Centella Ampoule', categorySlug: 'serum-ampoule', price: 15500, volume: '55ml', skinType: 'Sensitive, Redness', imageIndex: 3 },
  { brand: 'Numbuzin', title: 'No.3 Skin Softening Serum', categorySlug: 'serum-ampoule', price: 21000, volume: '50ml', skinType: 'Texture, Dull skin', imageIndex: 4 },

  { brand: 'COSRX', title: 'Low pH Good Morning Gel Cleanser', categorySlug: 'cleanser', price: 8900, volume: '150ml', skinType: 'Oily, Combination, All skin types', imageIndex: 5 },
  { brand: 'Round Lab', title: '1025 Dokdo Cleanser', categorySlug: 'cleanser', price: 12000, volume: '150ml', skinType: 'Sensitive, Dry', imageIndex: 6 },
  { brand: 'Anua', title: 'Heartleaf Pore Control Cleansing Oil', categorySlug: 'cleanser', price: 19000, volume: '200ml', skinType: 'Pore care, Makeup removal', imageIndex: 7 },
  { brand: 'Manyo', title: 'Pure Cleansing Oil', categorySlug: 'cleanser', price: 23000, volume: '200ml', skinType: 'All skin types, Makeup removal', imageIndex: 8 },
  { brand: 'Etude', title: 'SoonJung pH 6.5 Whip Cleanser', categorySlug: 'cleanser', price: 13000, volume: '150ml', skinType: 'Sensitive, Dry', imageIndex: 9 },

  { brand: 'Anua', title: 'Heartleaf 77 Soothing Toner', categorySlug: 'toner', price: 15900, volume: '250ml', skinType: 'Sensitive, Redness, All skin types', imageIndex: 10 },
  { brand: 'Round Lab', title: '1025 Dokdo Toner', categorySlug: 'toner', price: 14500, volume: '200ml', skinType: 'Sensitive, Dry, All skin types', imageIndex: 11 },
  { brand: 'Isntree', title: 'Green Tea Fresh Toner', categorySlug: 'toner', price: 16000, volume: '200ml', skinType: 'Oily, Combination', imageIndex: 12 },
  { brand: 'Pyunkang Yul', title: 'Essence Toner', categorySlug: 'toner', price: 17500, volume: '200ml', skinType: 'Dry, Sensitive', imageIndex: 13 },
  { brand: 'Klairs', title: 'Supple Preparation Unscented Toner', categorySlug: 'toner', price: 21000, volume: '180ml', skinType: 'Sensitive, Dry', imageIndex: 14 },

  { brand: 'Laneige', title: 'Water Bank Blue Hyaluronic Cream', categorySlug: 'cream', price: 34000, volume: '50ml', skinType: 'Dry, Normal, Dehydrated', imageIndex: 15 },
  { brand: 'Etude', title: 'SoonJung 2x Barrier Intensive Cream', categorySlug: 'cream', price: 17000, volume: '60ml', skinType: 'Sensitive, Dry, Damaged barrier', imageIndex: 16 },
  { brand: 'Dr.Jart+', title: 'Ceramidin Cream', categorySlug: 'cream', price: 39000, volume: '50ml', skinType: 'Dry, Sensitive, Damaged barrier', imageIndex: 17 },
  { brand: 'Aestura', title: 'Atobarrier 365 Cream', categorySlug: 'cream', price: 31000, volume: '80ml', skinType: 'Dry, Sensitive, Damaged barrier', imageIndex: 18 },
  { brand: 'Illiyoon', title: 'Ceramide Ato Concentrate Cream', categorySlug: 'cream', price: 16000, volume: '200ml', skinType: 'Dry, Sensitive', imageIndex: 19 },

  { brand: 'Beauty of Joseon', title: 'Relief Sun Rice Probiotics SPF50+', categorySlug: 'sunscreen', price: 13500, volume: '50ml', skinType: 'All skin types', imageIndex: 20 },
  { brand: 'Round Lab', title: 'Birch Juice Moisturizing Sunscreen', categorySlug: 'sunscreen', price: 22000, volume: '50ml', skinType: 'Dry, Sensitive', imageIndex: 21 },
  { brand: 'Skin1004', title: 'Hyalu-Cica Water-Fit Sun Serum', categorySlug: 'sunscreen', price: 18000, volume: '50ml', skinType: 'Sensitive, Dehydrated', imageIndex: 22 },
  { brand: 'Isntree', title: 'Hyaluronic Acid Watery Sun Gel', categorySlug: 'sunscreen', price: 17000, volume: '50ml', skinType: 'Dry, All skin types', imageIndex: 23 },
  { brand: 'Innisfree', title: 'Daily UV Defense Sunscreen', categorySlug: 'sunscreen', price: 15000, volume: '50ml', skinType: 'All skin types', imageIndex: 0 },

  { brand: 'Mediheal', title: 'N.M.F Aquaring Ampoule Mask', categorySlug: 'mask-pack', price: 2500, volume: '1 sheet', skinType: 'Dry, Dehydrated, All skin types', imageIndex: 1 },
  { brand: 'Innisfree', title: 'Super Volcanic Pore Clay Mask', categorySlug: 'mask-pack', price: 15000, volume: '100ml', skinType: 'Oily, Pore care, Combination', imageIndex: 2 },
  { brand: 'Abib', title: 'Gummy Sheet Mask Heartleaf Sticker', categorySlug: 'mask-pack', price: 3500, volume: '1 sheet', skinType: 'Sensitive, Redness', imageIndex: 3 },

  { brand: 'Missha', title: 'M Perfect Cover BB Cream', categorySlug: 'foundation-cushion', price: 13800, volume: '50ml', skinType: 'Makeup base, All skin types', imageIndex: 4 },
  { brand: 'Clio', title: 'Kill Cover Mesh Glow Cushion', categorySlug: 'foundation-cushion', price: 32000, volume: '15g', skinType: 'Makeup base, Dry, Normal', imageIndex: 5 },
  { brand: 'Romand', title: 'Juicy Lasting Tint', categorySlug: 'lip', price: 9900, volume: '5.5g', skinType: 'Lip makeup', imageIndex: 6 },
  { brand: 'Peripera', title: 'Ink Velvet Lip Tint', categorySlug: 'lip', price: 9000, volume: '4g', skinType: 'Lip makeup', imageIndex: 7 },
  { brand: '3CE', title: 'Multi Eye Color Palette', categorySlug: 'eye-makeup', price: 38000, volume: '8.5g', skinType: 'Eye makeup', imageIndex: 8 },

  { brand: 'Ryo', title: 'Hair Loss Expert Care Shampoo', categorySlug: 'shampoo-treatment', price: 18000, volume: '400ml', skinType: 'Scalp care', imageIndex: 9 },
  { brand: 'Mise en Scene', title: 'Perfect Serum Original Shampoo', categorySlug: 'shampoo-treatment', price: 13500, volume: '680ml', skinType: 'Dry damaged hair', imageIndex: 10 },
  { brand: 'Lador', title: 'Perfect Hair Fill-Up Treatment', categorySlug: 'shampoo-treatment', price: 16000, volume: '150ml', skinType: 'Damaged hair', imageIndex: 11 },
  { brand: 'Illiyoon', title: 'Ceramide Ato Lotion', categorySlug: 'body-care', price: 19000, volume: '350ml', skinType: 'Dry, Sensitive body skin', imageIndex: 12 },
  { brand: 'Derma B', title: 'Daily Moisture Body Lotion', categorySlug: 'body-care', price: 17000, volume: '400ml', skinType: 'Dry body skin', imageIndex: 13 },
];

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"+]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function getProductImage(imageIndex: number): string {
  return productImages[imageIndex % productImages.length];
}

function buildDescription(brand: string, title: string): string {
  return `${brand} ${title} is a carefully selected Korean beauty product for a clean, premium, and practical daily cosmetic routine.`;
}

function buildExpandedProducts(): ExpandedProductSeed[] {
  return realProducts.map((product, index) => ({
    ...product,
    index,
  }));
}

async function seedCategories(
  categoryRepo: ReturnType<typeof AppDataSource.getRepository<Category>>,
) {
  const categoryMap = new Map<string, Category>();

  for (const item of categorySeeds) {
    const parent = item.parentSlug ? categoryMap.get(item.parentSlug) : null;

    let category = await categoryRepo.findOne({
      where: { slug: item.slug },
    });

    const data = {
      name: item.nameEn,
      slug: item.slug,
      nameUz: item.nameUz,
      nameRu: item.nameRu,
      nameEn: item.nameEn,
      nameKo: item.nameKo,
      parentId: parent?.id ?? null,
      level: item.level,
      sortOrder: item.sortOrder,
      isLeaf: item.isLeaf,
      isActive: true,
    };

    if (!category) {
      category = categoryRepo.create(data);
    } else {
      Object.assign(category, data);
    }

    const saved = await categoryRepo.save(category);
    categoryMap.set(saved.slug, saved);
  }

  return categoryMap;
}

async function clearProducts(
  productRepo: ReturnType<typeof AppDataSource.getRepository<Product>>,
  imageRepo: ReturnType<typeof AppDataSource.getRepository<ProductImage>>,
  videoRepo: ReturnType<typeof AppDataSource.getRepository<ProductVideo>>,
) {
  await videoRepo.createQueryBuilder().delete().execute();
  await imageRepo.createQueryBuilder().delete().execute();
  await productRepo.createQueryBuilder().delete().execute();
}

async function seedProducts(
  productRepo: ReturnType<typeof AppDataSource.getRepository<Product>>,
  imageRepo: ReturnType<typeof AppDataSource.getRepository<ProductImage>>,
  videoRepo: ReturnType<typeof AppDataSource.getRepository<ProductVideo>>,
  categoryMap: Map<string, Category>,
) {
  await clearProducts(productRepo, imageRepo, videoRepo);

  const products = buildExpandedProducts();

  let savedCount = 0;
  let skippedCount = 0;

  for (const item of products) {
    try {
      const category = categoryMap.get(item.categorySlug);

      if (!category) {
        skippedCount++;

        console.warn(
          `⚠️ Category not found -> product="${item.title}" slug="${item.categorySlug}"`,
        );

        continue;
      }

      const slug = slugify(`${item.brand}-${item.title}`);

      const existing = await productRepo.findOne({
        where: { slug },
      });

      if (existing) {
        console.warn(`⚠️ Product already exists -> ${slug}`);
        skippedCount++;
        continue;
      }

      const oldPrice = Math.round(item.price * 1.22);

      const discountPercent = Math.round(
        ((oldPrice - item.price) / oldPrice) * 100,
      );

      const mainProductImage = getProductImage(item.imageIndex);

      const detailProductImage = getProductImage(item.imageIndex + 1);

      const lifestyleImage = getProductImage(item.imageIndex + 2);

      const product = productRepo.create({
        categoryId: category.id,

        slug,

        brand: item.brand,

        title: item.title,
        titleUz: item.title,
        titleRu: item.title,
        titleEn: item.title,
        titleKo: item.title,

        countryOfOrigin: 'South Korea',

        volume: item.volume,

        skinType: item.skinType,

        genderTarget: ProductGenderTarget.UNISEX,

        shortDescription:
          `${item.brand} professional Korean cosmetic product.`,

        description: buildDescription(item.brand, item.title),

        descriptionUz:
          `${item.brand} ${item.title} — kundalik kosmetik parvarish uchun tanlangan Koreya mahsuloti.`,

        descriptionRu:
          `${item.brand} ${item.title} — корейский косметический продукт для ежедневного ухода.`,

        descriptionEn:
          buildDescription(item.brand, item.title),

        descriptionKo:
          `${item.brand} ${item.title} 데일리 뷰티 케어를 위한 한국 화장품입니다.`,

        benefitsUz:
          'Terini parvarish qilish, namlantirish va kundalik beauty routine uchun mos.',

        benefitsRu:
          'Подходит для ежедневного ухода, увлажнения и поддержания аккуратного вида кожи.',

        benefitsEn:
          'Helps support daily care, hydration, and a clean beauty routine.',

        benefitsKo:
          '데일리 케어와 보습 루틴에 적합합니다.',

        howToUseUz:
          'Tozalangan teriga kerakli miqdorda surting.',

        howToUseRu:
          'Нанесите нужное количество на очищенную кожу.',

        howToUseEn:
          'Apply an appropriate amount to clean skin.',

        howToUseKo:
          '세안 후 적당량을 피부에 발라주세요.',

        ingredientsUz:
          'Mahsulot tarkibi turiga qarab farq qiladi.',

        ingredientsRu:
          'Состав зависит от типа продукта.',

        ingredientsEn:
          'Ingredients vary by product type.',

        ingredientsKo:
          '제품마다 성분이 다를 수 있습니다.',

        warningUz:
          'Ko‘zga tushirmang.',

        warningRu:
          'Избегайте попадания в глаза.',

        warningEn:
          'Avoid contact with eyes.',

        warningKo:
          '눈에 들어가지 않도록 주의하세요.',

        price: item.price,

        oldPrice,

        discountPercent,

        currency: 'KRW',

        stock: 30 + (item.index % 60),

        soldCount: 50 + item.index * 7,

        rating: Number(
          (4.3 + (item.index % 7) * 0.08).toFixed(2),
        ),

        reviewCount: 20 + item.index * 3,

        sortOrder: item.index,

        isFeatured: item.index % 5 === 0,

        isBestSeller: item.index % 7 === 0,

        isNewArrival: item.index % 6 === 0,

        isRecommended: item.index % 4 === 0,

        isActive: true,

        status: ProductStatus.ACTIVE,

        thumbnailUrl: mainProductImage,

        mainImageUrl: mainProductImage,
      });

      const savedProduct = await productRepo.save(product);

      await imageRepo.save([
        imageRepo.create({
          productId: savedProduct.id,
          imageUrl: mainProductImage,
          altText: `${savedProduct.brand} thumbnail`,
          type: ProductImageType.THUMBNAIL,
          isThumbnail: true,
          isMain: true,
          sortOrder: 0,
          isActive: true,
        }),

        imageRepo.create({
          productId: savedProduct.id,
          imageUrl: detailProductImage,
          altText: `${savedProduct.brand} detail`,
          type: ProductImageType.DETAIL,
          isThumbnail: false,
          isMain: false,
          sortOrder: 1,
          isActive: true,
        }),

        imageRepo.create({
          productId: savedProduct.id,
          imageUrl: lifestyleImage,
          altText: `${savedProduct.brand} lifestyle`,
          type: ProductImageType.DETAIL,
          isThumbnail: false,
          isMain: false,
          sortOrder: 2,
          isActive: true,
        }),
      ]);

      await videoRepo.save(
        videoRepo.create({
          productId: savedProduct.id,

          title: `${savedProduct.title} how to use`,

          videoUrl: videoBase,

          thumbnailUrl: mainProductImage,

          type: ProductVideoType.HOW_TO_USE,

          durationSeconds: 60,

          sortOrder: 0,

          isActive: true,
        }),
      );

      savedCount++;

      console.log(
        `✅ Product seeded -> ${savedProduct.title}`,
      );
    } catch (error) {
      skippedCount++;

      console.error(
        `❌ Failed product -> ${item.title}`,
      );

      console.error(error);
    }
  }

  console.log(`✅ Saved products = ${savedCount}`);
  console.log(`⚠️ Skipped products = ${skippedCount}`);

  return savedCount;
}