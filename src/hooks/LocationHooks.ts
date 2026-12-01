import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apicall from '@/config/APIConfig';

export interface City {
  id: string;
  name: string;
  state: string;
  isEnabled: boolean;
  createdAt: string;
  zones?: Zone[];
}

export interface Zone {
  id: string;
  cityId: string;
  area: string;
  pincodes: string;
  activeProviders: number;
  coveragePercent: number;
  isEnabled: boolean;
  createdAt: string;
}

export const useAdminCities = () => {
  return useQuery({
    queryKey: ['admin-cities'],
    queryFn: async () => {
      const res = await apicall.get<City[]>('/admin/locations/cities');
      return res.data;
    },
  });
};

export const useAdminZones = (cityId: string) => {
  return useQuery({
    queryKey: ['admin-zones', cityId],
    queryFn: async () => {
      const res = await apicall.get<Zone[]>("/admin/locations/cities/" + cityId + "/zones");
      return res.data;
    },
    enabled: cityId !== 'all',
  });
};

export const useToggleCity = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.patch("/admin/locations/cities/" + id + "/toggle"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-cities'] }),
  });
};

export const useToggleZone = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => apicall.patch("/admin/locations/zones/" + id + "/toggle"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-zones'] }),
  });
};

export const useCreateCity = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string; state: string }) => apicall.post<City>("/admin/locations/cities", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-cities'] }),
  });
};

export const useCreateZone = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { cityId: string; area: string; pincodes: string }) =>
      apicall.post<Zone>("/admin/locations/zones", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-zones'] }),
  });
};


