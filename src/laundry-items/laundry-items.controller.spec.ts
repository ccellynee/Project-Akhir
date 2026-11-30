import { Test, TestingModule } from '@nestjs/testing';
import { LaundryItemsController } from './laundry-items.controller.js';

describe('LaundryItemsController', () => {
  let controller: LaundryItemsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LaundryItemsController],
    }).compile();

    controller = module.get<LaundryItemsController>(LaundryItemsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
