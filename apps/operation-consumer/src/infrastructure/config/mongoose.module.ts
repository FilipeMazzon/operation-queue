import {Module} from '@nestjs/common';
import {ConfigModule, ConfigService} from '@nestjs/config';
import {MongooseModule} from "@nestjs/mongoose";
import {ConfigEnum} from "../../../../../libs/types/src";

@Module({
    imports: [
        MongooseModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                uri: configService.get<string>(ConfigEnum.MONGODB_URI),
            }),
            inject: [ConfigService],
        })
    ],
    exports: [MongooseModule],
})
export class MongooseConfigModule {}
