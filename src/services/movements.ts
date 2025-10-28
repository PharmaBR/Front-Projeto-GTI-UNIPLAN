// API client para Movements
import { api } from './api';
import {
  Movement,
  MovementCreate,
  MovementListResponse,
  MovementFilter,
} from '../types/movement';

function getTenantId(): string {
  const tenantId = localStorage.getItem('tenant_id');
  if (!tenantId) {
    throw new Error('Tenant ID não encontrado. Faça login novamente.');
  }
  return tenantId;
}

export const movementsAPI = {
  async list(params: MovementFilter = {}): Promise<MovementListResponse> {
    const tenant_id = getTenantId();
    const { data } = await api.get<MovementListResponse>('/movements', { 
      params: { ...params, tenant_id } 
    });
    return data;
  },
  async create(payload: MovementCreate): Promise<Movement> {
    const tenant_id = getTenantId();
    const { data } = await api.post<Movement>('/movements', { 
      ...payload, 
      tenant_id 
    });
    return data;
  },
  async get(id: string): Promise<Movement> {
    const tenant_id = getTenantId();
    const { data } = await api.get<Movement>(`/movements/${id}`, { 
      params: { tenant_id } 
    });
    return data;
  },
};
