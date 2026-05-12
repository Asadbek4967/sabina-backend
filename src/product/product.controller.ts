import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { GetProductsQueryDto } from './dto/get-products-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get('products')
  getAll(@Query() query: GetProductsQueryDto) {
    return this.productService.getAll(query);
  }

  @Get('products/:id')
  getById(@Param('id') id: string, @Query('locale') locale?: string) {
    return this.productService.getById(id, locale);
  }

  @Get('products/:id/detail')
  getDetail(@Param('id') id: string, @Query('locale') locale?: string) {
    return this.productService.getById(id, locale);
  }

  @Get('products/:id/related')
  getRelated(@Param('id') id: string, @Query('locale') locale?: string) {
    return this.productService.getRelatedProducts(id, locale);
  }

  @Get('categories/:id/products')
  getProductsByCategory(
    @Param('id') categoryId: string,
    @Query() query: GetProductsQueryDto,
  ) {
    return this.productService.getProductsByCategory(categoryId, query);
  }

  @Post('products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Patch('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(id, dto);
  }

  @Delete('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
}