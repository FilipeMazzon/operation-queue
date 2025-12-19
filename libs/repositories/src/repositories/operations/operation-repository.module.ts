import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Operation, OperationSchema } from '../../schemas';
import { OperationRepository } from './operation.repository';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Operation.name, schema: OperationSchema }])
    ],
    providers: [OperationRepository],
    exports: [OperationRepository]
})
export class OperationRepositoryModule {}