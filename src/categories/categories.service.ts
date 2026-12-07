import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { Category } from './entities/category.entity.js';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(Category)
        private readonly categoriesRepo: Repository<Category>,
    ) {}

    create(dto: CreateCategoryDto) {
        const category = this.categoriesRepo.create(dto);
        return this.categoriesRepo.save(category);
    }

    findAll() {
        return this.categoriesRepo.find({ order: { id: 'ASC' } });
    }

    async getSummary() {
        const rows = await this.categoriesRepo
            .createQueryBuilder('category')
            .leftJoin('category.products', 'product')
            .select('category.id', 'categoryId')
            .addSelect('category.name', 'categoryName')
            .addSelect('COUNT(product.id)', 'productCount')
            .addSelect(
                'COALESCE(SUM(product.price * product.stock), 0)',
                'totalStockValue',
            )
            .groupBy('category.id')
            .addGroupBy('category.name')
            .orderBy('category.id', 'ASC')
            .getRawMany();

        return rows.map((row) => ({
            categoryId: Number(row.categoryId),
            categoryName: row.categoryName as string,
            productCount: Number(row.productCount),
            totalStockValue: Number(row.totalStockValue),
        }));
    }
}
