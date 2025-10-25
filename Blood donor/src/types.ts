export interface Donor {
  id: string;
  name: string;
  bloodGroup: string;
  district: string;
  street: string;
  mobile: string;
  whatsapp?: string;
  description?: string;
  createdAt: string;
  isActive: boolean;
  donorKey: string;
}

export interface SearchFilters {
  bloodGroup: string;
  district: string;
  mobile: string;
  description: string;
}
