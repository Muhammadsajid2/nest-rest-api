import { IsArray, IsNotEmpty, IsOptional, IsString, IsMongoId, IsEnum } from 'class-validator';
import { RecordStatus, ToRecordStatus } from '../../constants/status.constant';

export class CreateSubCategoryDto {
  @IsNotEmpty()
  @IsArray()
  @IsMongoId({ each: true })
  category: string[];

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  img: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @ToRecordStatus()
  @IsEnum(RecordStatus, { message: 'status must be either Active or InActive' })
  status?: RecordStatus;

  @IsOptional()
  @IsMongoId()
  createdBy?: string;
}
