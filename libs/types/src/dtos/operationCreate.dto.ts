import {IsCurrency, IsNotEmpty, IsNumber, IsString} from 'class-validator';

export class OperationCreateDto {
    @IsNotEmpty()
    @IsString()
    external_id: string;

    @IsNotEmpty()
    @IsCurrency()
    currency: string;

    @IsNotEmpty()
    @IsNumber()
    amount: number;
}
