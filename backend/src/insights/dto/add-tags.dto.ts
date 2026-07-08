import { ArrayMinSize, IsArray, IsString } from 'class-validator';

export class AddTagsDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  nombres: string[];
}
