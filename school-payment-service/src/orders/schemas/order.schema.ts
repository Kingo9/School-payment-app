import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Order extends Document {
  @Prop({ type: Types.ObjectId, required: true }) school_id: Types.ObjectId;
  @Prop({ type: String }) trustee_id: string;
  @Prop({
    type: {
      name: String,
      id: String,
      email: String,
    },
  })
  student_info: { name: string; id: string; email: string };
  @Prop() gateway_name: string;
  @Prop() custom_order_id: string; // optional custom id to track
}

export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ custom_order_id: 1 });
OrderSchema.index({ school_id: 1 });
