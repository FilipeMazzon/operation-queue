import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Operation, OperationDocument } from '../../schemas';
import { GenericRepository } from '../generic.repository';

@Injectable()
export class OperationRepository extends GenericRepository<OperationDocument> {
    constructor(
        @InjectModel(Operation.name) private operationDocumentModel: Model<OperationDocument>
    ) {
        super(operationDocumentModel);
    }

    // Add specific methods for Operation if needed
    async findOperation(operationId: string): Promise<OperationDocument[]> {
        return this.operationDocumentModel.find({ operationId }).lean().exec();
    }
}
