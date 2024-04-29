import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 1, required: true })
  @IsNotEmpty()
  category_id: number;

  @ApiProperty({ example: 1, required: true })
  @IsNotEmpty()
  sub_category_id: number;

  @ApiProperty({ example: 1, required: true })
  @IsNotEmpty()
  sub_sub_category_id: number;

  @ApiProperty({ example: 1, required: true })
  @IsNotEmpty()
  brand_id: number;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
  })
  @Type(() => Array<Buffer>)
  imgs?: Express.Multer.File[];

  @ApiProperty({ required: false })
  @IsOptional()
  meta_title: string;

  @ApiProperty({ required: false })
  @IsOptional()
  heading_sub_description: string;

  @ApiProperty({ required: false })
  @IsOptional()
  sub_description: string;

  @ApiProperty({ example: 'Carburator Cleaner', required: true })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'MG-P-001',
    required: false,
  })
  @IsOptional()
  sku: string;

  // @ApiProperty({
  //   example: 'carburator-cleaner',
  //   required: true,
  // })
  // @Validate(IsNotExist, ['Product'], {
  //   message: 'slug already exist',
  // })
  // @IsNotEmpty()
  // slug: string;

  @ApiProperty({
    example: 10,
    minimum: 1,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Minimum stock is 1' })
  stock: number;

  @ApiProperty({
    example: 75000,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  price: number;

  @ApiProperty({
    example:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Tortor at risus viverra adipiscing at in tellus integer. Dignissim sodales ut eu sem integer vitae justo. Semper risus in hendrerit gravida rutrum. Libero volutpat sed cras ornare arcu dui. Blandit aliquam etiam erat velit scelerisque in dictum. Justo laoreet sit amet cursus sit amet dictum sit. Varius sit amet mattis vulputate. Viverra ipsum nunc aliquet bibendum enim facilisis gravida neque convallis. Faucibus et molestie ac feugiat. Morbi enim nunc faucibus a pellentesque sit. Adipiscing elit duis tristique sollicitudin nibh sit amet commodo nulla. Id velit ut tortor pretium viverra suspendisse.',
    required: true,
  })
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    example: true,
    required: true,
  })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  is_active: boolean;

  @ApiProperty({
    example: 500,
    required: true,
  })
  @IsNotEmpty()
  weight: number;

  @ApiProperty({
    example: 5,
    required: true,
  })
  @IsNotEmpty()
  height: number;

  @ApiProperty({
    example: 5,
    required: true,
  })
  @IsNotEmpty()
  length: number;

  @ApiProperty({
    example: 5,
    required: true,
  })
  @IsNotEmpty()
  width: number;

  // @ApiProperty({
  //   example: [8, 5, 4, 2, 1],
  //   required: true,
  // })
  // @IsNotEmpty()
  // reward: string[];
}
