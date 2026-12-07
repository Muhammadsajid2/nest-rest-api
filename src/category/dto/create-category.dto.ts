import { IsNotEmpty, IsOptional, IsString, IsMongoId, IsEnum } from 'class-validator';
import { RecordStatus, ToRecordStatus } from '../../constants/status.constant';

export class CreateCategoryDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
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
