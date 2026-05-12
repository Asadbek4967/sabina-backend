-- =========================================
-- CATEGORY SCHEMA UPGRADE
-- =========================================

ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS name_uz varchar(160),
  ADD COLUMN IF NOT EXISTS name_ru varchar(160),
  ADD COLUMN IF NOT EXISTS name_en varchar(160),
  ADD COLUMN IF NOT EXISTS name_ko varchar(160),
  ADD COLUMN IF NOT EXISTS icon_url text,
  ADD COLUMN IF NOT EXISTS banner_url text,
  ADD COLUMN IF NOT EXISTS parent_id uuid,
  ADD COLUMN IF NOT EXISTS level integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_leaf boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'categories'
      AND column_name = 'name'
  ) THEN
    EXECUTE '
      UPDATE categories
      SET
        name_uz = COALESCE(name_uz, name),
        name_ru = COALESCE(name_ru, name),
        name_en = COALESCE(name_en, name),
        name_ko = COALESCE(name_ko, name)
    ';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'fk_categories_parent_id'
  ) THEN
    ALTER TABLE categories
      ADD CONSTRAINT fk_categories_parent_id
      FOREIGN KEY (parent_id)
      REFERENCES categories(id)
      ON DELETE SET NULL;
  END IF;
END $$;


-- =========================================
-- PRODUCT SCHEMA UPGRADE
-- =========================================

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS title_uz varchar(200),
  ADD COLUMN IF NOT EXISTS title_ru varchar(200),
  ADD COLUMN IF NOT EXISTS title_en varchar(200),
  ADD COLUMN IF NOT EXISTS title_ko varchar(200),
  ADD COLUMN IF NOT EXISTS short_description text,
  ADD COLUMN IF NOT EXISTS description_uz text,
  ADD COLUMN IF NOT EXISTS description_ru text,
  ADD COLUMN IF NOT EXISTS description_en text,
  ADD COLUMN IF NOT EXISTS description_ko text,
  ADD COLUMN IF NOT EXISTS benefits_uz text,
  ADD COLUMN IF NOT EXISTS benefits_ru text,
  ADD COLUMN IF NOT EXISTS benefits_en text,
  ADD COLUMN IF NOT EXISTS benefits_ko text,
  ADD COLUMN IF NOT EXISTS how_to_use_uz text,
  ADD COLUMN IF NOT EXISTS how_to_use_ru text,
  ADD COLUMN IF NOT EXISTS how_to_use_en text,
  ADD COLUMN IF NOT EXISTS how_to_use_ko text,
  ADD COLUMN IF NOT EXISTS ingredients_uz text,
  ADD COLUMN IF NOT EXISTS ingredients_ru text,
  ADD COLUMN IF NOT EXISTS ingredients_en text,
  ADD COLUMN IF NOT EXISTS ingredients_ko text,
  ADD COLUMN IF NOT EXISTS warning_uz text,
  ADD COLUMN IF NOT EXISTS warning_ru text,
  ADD COLUMN IF NOT EXISTS warning_en text,
  ADD COLUMN IF NOT EXISTS warning_ko text,
  ADD COLUMN IF NOT EXISTS skin_type varchar(120),
  ADD COLUMN IF NOT EXISTS thumbnail_url text,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_best_seller boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_new_arrival boolean NOT NULL DEFAULT false;

UPDATE products
SET
  title_uz = COALESCE(title_uz, title),
  title_ru = COALESCE(title_ru, title),
  title_en = COALESCE(title_en, title),
  title_ko = COALESCE(title_ko, title),
  short_description = COALESCE(short_description, description),
  description_uz = COALESCE(description_uz, description),
  description_ru = COALESCE(description_ru, description),
  description_en = COALESCE(description_en, description),
  description_ko = COALESCE(description_ko, description),
  thumbnail_url = COALESCE(thumbnail_url, image_url);

CREATE INDEX IF NOT EXISTS idx_products_sort_order ON products(sort_order);
CREATE INDEX IF NOT EXISTS idx_products_is_best_seller ON products(is_best_seller);
CREATE INDEX IF NOT EXISTS idx_products_is_new_arrival ON products(is_new_arrival);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);


-- =========================================
-- PRODUCT IMAGES
-- =========================================

CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  image_url text NOT NULL,
  is_thumbnail boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id
  ON product_images(product_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'fk_product_images_product_id'
  ) THEN
    ALTER TABLE product_images
      ADD CONSTRAINT fk_product_images_product_id
      FOREIGN KEY (product_id)
      REFERENCES products(id)
      ON DELETE CASCADE;
  END IF;
END $$;


-- =========================================
-- PRODUCT VIDEOS
-- =========================================

CREATE TABLE IF NOT EXISTS product_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  title varchar(180) NOT NULL,
  video_url text NOT NULL,
  thumbnail_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_videos_product_id
  ON product_videos(product_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'fk_product_videos_product_id'
  ) THEN
    ALTER TABLE product_videos
      ADD CONSTRAINT fk_product_videos_product_id
      FOREIGN KEY (product_id)
      REFERENCES products(id)
      ON DELETE CASCADE;
  END IF;
END $$;