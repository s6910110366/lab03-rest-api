import { isInt, IsInt, IsNotEmpty, IsNumber, IsString, min, Min } from "class-validator";

export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsNumber()
    @Min(0)
    price: number;

    @IsInt()
    @Min(0)
    stock: number;

    @IsInt()
    @Min(1)
    category_id: number;
}