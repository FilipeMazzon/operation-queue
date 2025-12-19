import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { OperationService } from './operation.service';
import { OperationCreateDto } from '@app/types/dtos';
import { OperationCreateResponseDto } from './dtos/operation-create-response.dto';

@Controller({
  path: 'operations',
  version: '1',
})
export class OperationController {
  constructor(private readonly operationService: OperationService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOperation(
    @Body() operationCreateDto: OperationCreateDto,
  ): Promise<OperationCreateResponseDto> {
    return this.operationService.createOperation(operationCreateDto);
  }
}
