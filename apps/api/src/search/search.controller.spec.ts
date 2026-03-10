import { Test } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import type { SearchResponseDto } from '@makerlabmanager/shared';

describe('SearchController', () => {
  let controller: SearchController;
  let service: SearchService;

  const mockSearchResponse: SearchResponseDto = {
    query: 'resistor',
    results: [
      {
        id: 'comp-1',
        name: '10k Resistor',
        type: 'component',
        extra: { value: '10k', supplierPartNo: 'RES-10K' },
      },
    ],
    total: 1,
  };

  const mockService = {
    search: vi.fn().mockResolvedValue(mockSearchResponse),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [SearchController],
      providers: [{ provide: SearchService, useValue: mockService }],
    }).compile();
    controller = module.get(SearchController);
    service = module.get(SearchService);
  });

  it('should return search results', async () => {
    const result = await controller.search('resistor');
    expect(result).toEqual(mockSearchResponse);
    expect(service.search).toHaveBeenCalledWith('resistor');
  });

  it('should throw BadRequestException when query is empty', async () => {
    await expect(controller.search('')).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException when query is whitespace', async () => {
    await expect(controller.search('   ')).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException when query is undefined', async () => {
    await expect(controller.search(undefined as unknown as string)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should return results with correct structure', async () => {
    const result = await controller.search('resistor');
    expect(result.query).toBe('resistor');
    expect(result.results).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.results[0].type).toBe('component');
  });
});
