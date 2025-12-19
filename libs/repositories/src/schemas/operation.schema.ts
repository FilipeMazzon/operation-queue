import {Prop, Schema, SchemaFactory} from '@nestjs/mongoose';
import {Document} from 'mongoose';

export type OperationDocument = Operation & Document;

@Schema({timestamps: true})
export class Operation {
    @Prop({required: true})
    external_id: string;

    @Prop({required: true})
    amount: number;

    // could be 'USD', 'EUR', etc. and be enum
    @Prop({required: true})
    currency: string;

    @Prop({default: 'pending'})
    ts: string;
}

export const OperationSchema = SchemaFactory.createForClass(Operation);
