import { ArrayMinSize, IsArray, IsIn, IsString } from 'class-validator';

export class DevLoginDto {
  @IsString()
  sub: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsIn(['researcher', 'pm', 'admin'], { each: true })
  roles: string[];
}
