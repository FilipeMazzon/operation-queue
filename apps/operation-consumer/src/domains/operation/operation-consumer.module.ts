import {Module} from '@nestjs/common';
import {OperationConsumerProcessor} from "./operation.consumer.processor";
import {BullModule} from "@nestjs/bullmq";
import {BullMqOperationEnum} from "@app/types";
import {OperationRepositoryModule} from "@app/repositories";

@Module({
    imports: [
        BullModule.registerQueue({
            name: BullMqOperationEnum.operationQueue,
        }),
        OperationRepositoryModule
    ],
    controllers: [],
    providers: [OperationConsumerProcessor],
    exports: [OperationConsumerProcessor]
})
export class OperationConsumerModule {
}
