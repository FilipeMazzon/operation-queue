import {Module} from '@nestjs/common';
import {ConfigModule} from '@nestjs/config';
import {BullConfigModule} from './infrastructure/config/bull.module';
import {HealthModule} from "./domains/health/health.module";
import {OperationModule} from "./domains/operation/operation.module";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env'
        }),
        BullConfigModule,
        HealthModule,
        OperationModule,
    ],
})
export class AppModule {
}
