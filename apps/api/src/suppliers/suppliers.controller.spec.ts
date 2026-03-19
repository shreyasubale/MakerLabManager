import { Test } from '@nestjs/testing';
import { SuppliersController } from './suppliers.controller';
import { SuppliersService } from './suppliers.service';

describe('SuppliersController', () => {
  let controller: SuppliersController;
  let service: SuppliersService;

  const mockProduct = {
    name: 'Arduino Uno R3',
    description: 'Microcontroller board',
    price: 499,
    currency: 'INR',
    availability: true,
    url: 'https://robu.in/product/arduino-uno-r3',
    imageUrl: 'https://robu.in/wp-content/uploads/arduino-uno.jpg',
    partNumber: 'ARD-UNO-R3',
  };

  const mockSearchUrls = [{ supplier: 'robu', url: 'https://robu.in/?s=arduino&post_type=product' }];

  const mockService = {
    listSuppliers: vi.fn().mockReturnValue([{ name: 'robu' }]),
    getSearchUrls: vi.fn().mockReturnValue(mockSearchUrls),
    search: vi.fn().mockResolvedValue([mockProduct]),
    getProduct: vi.fn().mockResolvedValue(mockProduct),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [SuppliersController],
      providers: [{ provide: SuppliersService, useValue: mockService }],
    }).compile();

    controller = module.get(SuppliersController);
    service = module.get(SuppliersService);
  });

  it('should list available suppliers', () => {
    const result = controller.listSuppliers();
    expect(result).toEqual({ suppliers: [{ name: 'robu' }] });
    expect(service.listSuppliers).toHaveBeenCalled();
  });

  it('should search products with query and supplier', async () => {
    const result = await controller.search('arduino', 'robu');
    expect(result.searchUrls).toEqual(mockSearchUrls);
    expect(service.search).toHaveBeenCalledWith('arduino', 'robu');
  });

  it('should search products without specifying supplier', async () => {
    const result = await controller.search('sensor', undefined);
    expect(result.searchUrls).toEqual(mockSearchUrls);
    expect(service.search).toHaveBeenCalledWith('sensor', undefined);
  });

  it('should get product details by url', async () => {
    const url = 'https://robu.in/product/arduino-uno-r3';
    const result = await controller.getProduct(url, 'robu');
    expect(result).toEqual(mockProduct);
    expect(service.getProduct).toHaveBeenCalledWith(url, 'robu');
  });

  it('should default supplier to robu when getting product', async () => {
    const url = 'https://robu.in/product/arduino-uno-r3';
    const result = await controller.getProduct(url);
    expect(result).toEqual(mockProduct);
    expect(service.getProduct).toHaveBeenCalledWith(url, 'robu');
  });
});
