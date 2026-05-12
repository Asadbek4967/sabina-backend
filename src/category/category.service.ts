import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';

import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { GetCategoriesQueryDto } from './dto/get-categories-query.dto';

type CategoryTreeNode = Category & {
  children: CategoryTreeNode[];
};

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async getAll(query: GetCategoriesQueryDto): Promise<Category[]> {
    const qb = this.categoryRepository.createQueryBuilder('category');

    if (query.parentId !== undefined) {
      if (query.parentId === 'null' || query.parentId === '') {
        qb.andWhere('category.parentId IS NULL');
      } else {
        qb.andWhere('category.parentId = :parentId', {
          parentId: query.parentId,
        });
      }
    }

    const active = this.parseBooleanQuery(query.active);
    if (active !== null) {
      qb.andWhere('category.isActive = :active', { active });
    }

    const leaf = this.parseBooleanQuery(query.leaf);
    if (leaf !== null) {
      qb.andWhere('category.isLeaf = :leaf', { leaf });
    }

    qb.orderBy('category.level', 'ASC')
      .addOrderBy('category.sortOrder', 'ASC')
      .addOrderBy('category.nameEn', 'ASC');

    return qb.getMany();
  }

  async getTree(): Promise<CategoryTreeNode[]> {
    const categories = await this.categoryRepository.find({
      where: { isActive: true },
      order: {
        level: 'ASC',
        sortOrder: 'ASC',
        nameEn: 'ASC',
      },
    });

    return this.buildTree(categories);
  }

  async getById(id: string): Promise<Category> {
    const safeId = this.cleanRequiredText(id, 'Invalid category id');

    const category = await this.categoryRepository.findOne({
      where: { id: safeId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const slug = this.slugify(
      dto.slug || dto.nameEn || dto.nameUz || dto.nameRu || dto.nameKo,
    );

    await this.ensureSlugAvailable(slug);

    let parent: Category | null = null;

    if (dto.parentId) {
      parent = await this.categoryRepository.findOne({
        where: { id: dto.parentId },
      });

      if (!parent) {
        throw new BadRequestException('Parent category not found');
      }

      if (!parent.isActive) {
        throw new BadRequestException('Parent category is inactive');
      }
    }

    const nameEn = this.cleanRequiredText(
      dto.nameEn,
      'Category nameEn is required',
    );

    const category = this.categoryRepository.create({
      name: nameEn,
      slug,
      nameUz: this.cleanRequiredText(dto.nameUz, 'Category nameUz is required'),
      nameRu: this.cleanRequiredText(dto.nameRu, 'Category nameRu is required'),
      nameEn,
      nameKo: this.cleanRequiredText(dto.nameKo, 'Category nameKo is required'),
      iconUrl: this.cleanNullableText(dto.iconUrl),
      bannerUrl: this.cleanNullableText(dto.bannerUrl),
      parentId: parent?.id ?? null,
      level: parent ? parent.level + 1 : 1,
      sortOrder: this.normalizeSortOrder(dto.sortOrder),
      isLeaf: true,
      isActive: dto.isActive ?? true,
    });

    const saved = await this.categoryRepository.save(category);

    if (parent) {
      await this.refreshLeafStatus(parent.id);
    }

    await this.refreshLeafStatus(saved.id);

    return this.getById(saved.id);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.getById(id);
    const oldParentId = category.parentId;

    if (dto.slug !== undefined) {
      const nextSlug = this.slugify(dto.slug);

      if (nextSlug !== category.slug) {
        await this.ensureSlugAvailable(nextSlug, category.id);
        category.slug = nextSlug;
      }
    }

    if (dto.nameUz !== undefined) {
      category.nameUz = this.cleanRequiredText(
        dto.nameUz,
        'nameUz cannot be empty',
      );
    }

    if (dto.nameRu !== undefined) {
      category.nameRu = this.cleanRequiredText(
        dto.nameRu,
        'nameRu cannot be empty',
      );
    }

    if (dto.nameEn !== undefined) {
      category.nameEn = this.cleanRequiredText(
        dto.nameEn,
        'nameEn cannot be empty',
      );
      category.name = category.nameEn;
    }

    if (dto.nameKo !== undefined) {
      category.nameKo = this.cleanRequiredText(
        dto.nameKo,
        'nameKo cannot be empty',
      );
    }

    if (dto.iconUrl !== undefined) {
      category.iconUrl = this.cleanNullableText(dto.iconUrl);
    }

    if (dto.bannerUrl !== undefined) {
      category.bannerUrl = this.cleanNullableText(dto.bannerUrl);
    }

    if (dto.sortOrder !== undefined) {
      category.sortOrder = this.normalizeSortOrder(dto.sortOrder);
    }

    if (dto.isActive !== undefined) {
      category.isActive = dto.isActive;
    }

    if (dto.parentId !== undefined) {
      await this.changeParent(category, dto.parentId);
    }

    const saved = await this.categoryRepository.save(category);

    if (dto.parentId !== undefined) {
      await this.rebuildSubtreeLevels(saved.id);

      if (oldParentId) {
        await this.refreshLeafStatus(oldParentId);
      }

      if (saved.parentId) {
        await this.refreshLeafStatus(saved.parentId);
      }
    }

    await this.refreshLeafStatus(saved.id);

    return this.getById(saved.id);
  }

  async remove(id: string) {
    const category = await this.getById(id);

    const childCount = await this.categoryRepository.count({
      where: { parentId: category.id },
    });

    if (childCount > 0) {
      throw new BadRequestException(
        'Cannot delete category that has child categories',
      );
    }

    const parentId = category.parentId;

    await this.categoryRepository.remove(category);

    if (parentId) {
      await this.refreshLeafStatus(parentId);
    }

    return {
      success: true,
      message: 'Category deleted successfully',
    };
  }

  private buildTree(categories: Category[]): CategoryTreeNode[] {
    const nodeMap = new Map<string, CategoryTreeNode>();
    const roots: CategoryTreeNode[] = [];

    for (const category of categories) {
      nodeMap.set(category.id, {
        ...category,
        children: [],
      });
    }

    for (const category of categories) {
      const currentNode = nodeMap.get(category.id);
      if (!currentNode) continue;

      if (category.parentId) {
        const parentNode = nodeMap.get(category.parentId);

        if (parentNode) {
          parentNode.children.push(currentNode);
        } else {
          roots.push(currentNode);
        }
      } else {
        roots.push(currentNode);
      }
    }

    this.sortTree(roots);

    return roots;
  }

  private async changeParent(category: Category, nextParentId?: string | null) {
    if (!nextParentId) {
      category.parentId = null;
      category.level = 1;
      return;
    }

    if (nextParentId === category.id) {
      throw new BadRequestException('Category cannot be parent of itself');
    }

    const nextParent = await this.categoryRepository.findOne({
      where: { id: nextParentId },
    });

    if (!nextParent) {
      throw new BadRequestException('Parent category not found');
    }

    const isCircular = await this.isDescendantOf(nextParent.id, category.id);

    if (isCircular) {
      throw new BadRequestException(
        'Invalid parent category: circular hierarchy detected',
      );
    }

    category.parentId = nextParent.id;
    category.level = nextParent.level + 1;
  }

  private async ensureSlugAvailable(slug: string, excludeId?: string) {
    const existing = await this.categoryRepository.findOne({
      where: excludeId ? { slug, id: Not(excludeId) } : { slug },
    });

    if (existing) {
      throw new BadRequestException('Slug already exists');
    }
  }

  private async refreshLeafStatus(categoryId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });

    if (!category) return;

    const childCount = await this.categoryRepository.count({
      where: {
        parentId: categoryId,
        isActive: true,
      },
    });

    const nextIsLeaf = childCount === 0;

    if (category.isLeaf !== nextIsLeaf) {
      category.isLeaf = nextIsLeaf;
      await this.categoryRepository.save(category);
    }
  }

  private async rebuildSubtreeLevels(rootId: string) {
    const allCategories = await this.categoryRepository.find({
      order: {
        level: 'ASC',
        sortOrder: 'ASC',
      },
    });

    const byParent = new Map<string | null, Category[]>();

    for (const category of allCategories) {
      const key = category.parentId ?? null;
      const list = byParent.get(key) ?? [];
      list.push(category);
      byParent.set(key, list);
    }

    const root = allCategories.find((item) => item.id === rootId);
    if (!root) return;

    const updates: Category[] = [];

    const dfs = (node: Category, level: number) => {
      if (node.level !== level) {
        node.level = level;
        updates.push(node);
      }

      const children = byParent.get(node.id) ?? [];

      for (const child of children) {
        dfs(child, level + 1);
      }
    };

    dfs(root, root.level);

    if (updates.length > 0) {
      await this.categoryRepository.save(updates);
    }
  }

  private async isDescendantOf(
    possibleParentId: string,
    categoryId: string,
  ): Promise<boolean> {
    let currentId: string | null = possibleParentId;

    while (currentId) {
      if (currentId === categoryId) {
        return true;
      }

      const current = await this.categoryRepository.findOne({
        where: { id: currentId },
        select: {
          id: true,
          parentId: true,
        },
      });

      if (!current) {
        return false;
      }

      currentId = current.parentId;
    }

    return false;
  }

  private sortTree(nodes: CategoryTreeNode[]) {
    nodes.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) {
        return a.sortOrder - b.sortOrder;
      }

      return a.nameEn.localeCompare(b.nameEn);
    });

    for (const node of nodes) {
      if (node.children.length > 0) {
        this.sortTree(node.children);
      }
    }
  }

  private parseBooleanQuery(value?: string): boolean | null {
    if (value === undefined || value === null) return null;

    const normalized = value.trim().toLowerCase();

    if (normalized === 'true') return true;
    if (normalized === 'false') return false;

    return null;
  }

  private cleanRequiredText(
    value: string | undefined | null,
    message: string,
  ): string {
    const safe = value?.trim();

    if (!safe) {
      throw new BadRequestException(message);
    }

    return safe;
  }

  private cleanNullableText(value?: string | null): string | null {
    const safe = value?.trim();
    return safe && safe.length > 0 ? safe : null;
  }

  private normalizeSortOrder(value?: number | null): number {
    const parsed = Number(value);

    if (!Number.isFinite(parsed)) {
      return 0;
    }

    return Math.max(0, Math.floor(parsed));
  }

  private slugify(value?: string | null): string {
    const safe = value?.trim();

    if (!safe) {
      throw new BadRequestException('Category slug or name is required');
    }

    const slug = safe
      .toLowerCase()
      .replace(/['"]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');

    if (!slug) {
      throw new BadRequestException('Invalid category slug');
    }

    return slug;
  }
}