import {
    BadRequestException, 
    Inject, 
    Injectable,
    NotFoundException, 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity.js';
import { CreateCategoryDto } from '../categories/dto/create-category.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/products.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { AdjustStockDto } from './dto/adjust-stock.dto.js';


@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productsRepo: Repository<Product>,
        @InjectRepository(Category)
        private readonly categoriesRepo: Repository<Category>,
    ) {}

    private async assertCategoryExists(categoryId: number) {
        const category = await this.categoriesRepo.findOneBy({ id: categoryId });
        if (!category) {
            throw new BadRequestException(`ไม่พบหมวดหมู่ id ${categoryId}`);
        }
    }

    async create(dto: CreateProductDto) {
        await this.assertCategoryExists(dto.category_id);
        const product = this.productsRepo.create(dto);
        return this.productsRepo.save(product);
    }

    findAll() {
        return this.productsRepo.find({
            relations: { category: true },
            order: { id: 'ASC' },
        });
    }

    async findOne(id: number) {
        const product = await this.productsRepo.findOneBy({ id });
        if (!product) {
            throw new NotFoundException(`ไม่พบสินค้า id ${id}`);
        }
        return product
    }

    async update(id: number, dto: UpdateProductDto) {
        const product = await this.findOne(id);
        if (dto.category_id !== undefined) {
            await this.assertCategoryExists(dto.category_id);
        }
        Object.assign(product, dto);
        return this.productsRepo.save(product);
    }

    async remove(id: number) {
        const product = await this.findOne(id);
        await this.productsRepo.remove(product);
        return { message: `ลบสินค้า id ${id} เรียบร้อย`};
    }

    async adjustStock(id: number, dto: AdjustStockDto) {
        const result = await this.productsRepo
            .createQueryBuilder()
            .update(Product)
            .set({ stock: () => 'stock + :qty' })
            .where('id = :id AND stock + :qty >= 0', { id, qty: dto.quantity })
            .execute();

        if (result.affected === 0) {
            const product = await this.productsRepo.findOneBy({ id });
            if (!product) {
                throw new NotFoundException(`ไม่พบสินค้า id ${id}`);
            }
            throw new BadRequestException(
                `สต็อกไม่พอ (คงเหลือ ${product.stock}, ต้องการปรับ ${dto.quantity})`,
            );
        }
        return this.findOne(id);

    }
}
