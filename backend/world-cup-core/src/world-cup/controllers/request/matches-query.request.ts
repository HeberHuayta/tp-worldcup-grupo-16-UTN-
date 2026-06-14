import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { LanguageEnum } from '../../../basic/model/language.enum';

export class MatchesQueryRequest {
  @ApiPropertyOptional({
    description: 'Filter matches by tournament stage',
    example: 'GROUP_STAGE',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  stage?: string;

  @ApiPropertyOptional({
    enum: [LanguageEnum.ES, LanguageEnum.EN],
    default: LanguageEnum.ES,
    description: 'Localization language (es/en)',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEnum(LanguageEnum)
  lang?: LanguageEnum;
}
