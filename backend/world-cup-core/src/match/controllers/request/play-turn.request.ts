import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';


export class PlayTurnRequest {
  @ApiProperty({
    description: 'Opción elegida por el usuario (1, 2, 3, 4)',
    example: 1,
    minimum: 1,
  })
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  selectedOption: number;
}