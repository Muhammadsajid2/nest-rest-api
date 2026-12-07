import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type KhataFileDocument = HydratedDocument<KhataFile>;

// Uploaded transaction images are kept in MongoDB because the API runs on
// serverless hosting, where files written to the local disk are not persisted.
@Schema({ timestamps: true })
export class KhataFile {
  @Prop({ type: Types.ObjectId, ref: 'Khata', required: true, index: true })
  khataId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  uploadedBy: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  size: number;

  @Prop({ type: Buffer, required: true })
  data: Buffer;
}

export const KhataFileSchema = SchemaFactory.createForClass(KhataFile);
