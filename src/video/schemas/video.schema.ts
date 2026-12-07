import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { RecordStatus } from '../../constants/status.constant';
import { Category } from '../../category/schemas/category.schema';
import { SubCategory } from '../../sub-category/schemas/sub-category.schema';
import { VideoLinkType } from '../constants/link-type.enum';

export type VideoDocument = Video & Document;

@Schema({ timestamps: true })
export class Video extends Document {
  @Prop({ required: true })
  label: string;

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: Category.name }],
    ref: Category.name,
    required: true,
  })
  category: mongoose.Schema.Types.ObjectId[];

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: SubCategory.name }],
    ref: SubCategory.name,
    required: true,
  })
  subCategory: mongoose.Schema.Types.ObjectId[];

  @Prop({ required: true })
  img: string;

  @Prop({ type: [String], default: [] })
  url: string[];

  @Prop({
    type: String,
    enum: Object.values(VideoLinkType),
    default: VideoLinkType.M3U8,
  })
  linkType: VideoLinkType;

  // ClearKey DRM keys, only used when linkType is MPD.
  @Prop({ type: String, default: null })
  clearKey1: string | null;

  @Prop({ type: String, default: null })
  clearKey2: string | null;

  @Prop()
  description: string;

  @Prop({ type: Boolean, default: false })
  highlights: boolean;

  @Prop({
    type: String,
    enum: Object.values(RecordStatus),
    default: RecordStatus.ACTIVE,
  })
  status: RecordStatus;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name })
  createdBy: mongoose.Schema.Types.ObjectId;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
