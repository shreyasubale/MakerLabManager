export interface DashboardDto {
  counts: {
    components: number;
    consumables: number;
    equipment: number;
    projects: number;
    locations: number;
  };
  lowStock: Array<{
    id: string;
    name: string;
    type: 'component' | 'consumable';
    quantity: number;
    minQuantity: number;
  }>;
  activeProjects: Array<{
    id: string;
    name: string;
    status: string;
  }>;
  recentTransactions: Array<{
    id: string;
    itemId: string;
    itemType: string;
    quantityChange: number;
    reason: string | null;
    timestamp: string;
  }>;
}
