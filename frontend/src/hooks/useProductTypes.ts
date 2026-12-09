import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

export interface ProductType {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  products_count?: number;
}

export const useProductTypes = (options?: { all?: boolean }) => {
  return useQuery<ProductType[]>({
    queryKey: ['product-types', options],
    queryFn: async () => {
      const endpoint = options?.all ? '/admin/product-types' : '/product-types';
      const { data } = await api.get(endpoint, {
        params: options?.all ? { all: true } : undefined,
      });
      const productTypes = data?.data ?? data;
      if (!Array.isArray(productTypes)) {
        throw new Error('Respuesta inesperada al cargar los tipos de producto.');
      }
      return productTypes;
    },
  });
};

export const useCreateProductType = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newProductType: Partial<ProductType>) => {
      const { data } = await api.post('/admin/product-types', newProductType);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-types'] });
    },
  });
};

export const useUpdateProductType = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<ProductType> }) => {
      const { data: responseData } = await api.put(`/admin/product-types/${id}`, data);
      return responseData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-types'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useDeleteProductType = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/product-types/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-types'] });
    },
  });
};
