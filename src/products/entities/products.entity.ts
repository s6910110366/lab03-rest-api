import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    type Relation,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 150 })
    name: string;

    @Column({
        type: 'numeric',
        precision: 10,
        scale: 2,
        transformer: {
            to: (value: number) => value,
            from: (value: string) => parseFloat(value),
        },
    })

    price: number;

    @Column({ type: 'int', default: 0 })
    stock: number;

    @Column({ name: 'category_id' })
    category_id: number;

    @ManyToOne(() => Category, (category) => category.products, {
        nullable: false,
    })

    @JoinColumn({ name: 'category_id' })
    category: Relation<Category>;
}