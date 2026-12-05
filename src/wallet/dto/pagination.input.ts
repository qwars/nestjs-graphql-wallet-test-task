import { InputType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

@InputType()
export class PaginationInput {
  @Field(() => Int, { defaultValue: 0 })
  @IsInt()
  @Min(0)
  @ApiProperty({ description: 'Смещение', example: 0 })
  offset?: number = 0;

  @Field(() => Int, { defaultValue: 50 })
  @IsInt()
  @Min(1)
  @Max(100)
  @ApiProperty({ description: 'Лимит записей', example: 50, maximum: 100 })
  limit?: number = 50;
}
