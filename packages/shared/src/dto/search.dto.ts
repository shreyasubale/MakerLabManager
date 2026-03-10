export interface SearchResultDto {
  id: string;
  name: string;
  type: 'component' | 'consumable' | 'equipment' | 'project';
  description?: string | null;
  extra?: Record<string, unknown>;
}

export interface SearchResponseDto {
  query: string;
  results: SearchResultDto[];
  total: number;
}
