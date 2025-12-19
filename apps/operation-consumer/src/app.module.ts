import {Module} from '@nestjs/common';
import { MongooseConfigModule } from "./infrastructure/config/mongoose.module";
import { BullConfigModule } from "./infrastructure/config/bull.module";
import { ConfigModule } from "@nestjs/config";
import {OperationConsumerModule} from "./domains/operation/operation-consumer.module";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env'
        }),
        BullConfigModule,
        MongooseConfigModule,
        OperationConsumerModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
