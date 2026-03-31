import { Test, TestingModule } from '@nestjs/testing';
import { MarketController } from './market.controller';
import { MarketService } from '../../services/market/market.service';

describe('MarketController', () => {
  let marketController: MarketController;
  let marketService: {
    findAllProducts: jest.Mock;
    findProductById: jest.Mock;
    createProduct: jest.Mock;
    updateProduct: jest.Mock;
    removeProduct: jest.Mock;
  };

  const productPayload = {
    name: 'Caderno de Calculo II',
    description: 'Material com exercicios resolvidos, resumo teorico e lista complementar.',
    price: 49.9,
  };

  beforeEach(async () => {
    marketService = {
      findAllProducts: jest.fn(),
      findProductById: jest.fn(),
      createProduct: jest.fn(),
      updateProduct: jest.fn(),
      removeProduct: jest.fn(),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [MarketController],
      providers: [
        {
          provide: MarketService,
          useValue: marketService,
        },
      ],
    }).compile();

    marketController = app.get<MarketController>(MarketController);
  });

  it('should be defined', () => {
    expect(marketController).toBeDefined();
  });

  it('should delegate findAll to MarketService', async () => {
    marketService.findAllProducts.mockResolvedValue([{ id: 1, ...productPayload }]);

    await marketController.findAll();

    expect(marketService.findAllProducts).toHaveBeenCalledTimes(1);
  });

  it('should delegate findOne to MarketService', async () => {
    marketService.findProductById.mockResolvedValue({ id: 1, ...productPayload });

    await marketController.findOne(1);

    expect(marketService.findProductById).toHaveBeenCalledWith(1);
  });

  it('should delegate create to MarketService', async () => {
    marketService.createProduct.mockResolvedValue({ id: 1, ...productPayload });

    await marketController.create(productPayload);

    expect(marketService.createProduct).toHaveBeenCalledWith(productPayload);
  });

  it('should delegate update to MarketService', async () => {
    marketService.updateProduct.mockResolvedValue({ id: 1, ...productPayload });

    await marketController.update(1, productPayload);

    expect(marketService.updateProduct).toHaveBeenCalledWith(1, productPayload);
  });

  it('should delegate remove to MarketService', async () => {
    marketService.removeProduct.mockResolvedValue({ message: 'Produto removido com sucesso' });

    await marketController.remove(1);

    expect(marketService.removeProduct).toHaveBeenCalledWith(1);
  });
});
