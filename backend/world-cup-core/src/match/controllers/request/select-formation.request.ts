import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SelectFormationRequest {
  @ApiProperty({
    description: 'Código de la formación (ej: 4-3-3, 4-4-2, 5-4-1)',
    example: '4-3-3',
    enum: ['4-3-3', '4-4-2', '5-4-1', '3-5-2', '4-2-3-1']
  })
  @IsNotEmpty()
  @IsString()
  formation: string;
}