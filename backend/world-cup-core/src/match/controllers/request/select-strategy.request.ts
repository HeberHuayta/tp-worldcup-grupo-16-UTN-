import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SelectStrategyRequest {
  @ApiProperty({
    description: 'Código de la estrategia (ej: ATTACK, DEFENSE, COUNTER_ATTACK)',
    example: 'ATTACK',
  })
  @IsNotEmpty()
  @IsString()
  strategy: string;
}