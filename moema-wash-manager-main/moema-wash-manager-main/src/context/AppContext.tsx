import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Agreement, Service, VehicleEntry } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface AppContextType {
  agreements: Agreement[];
  services: Service[];
  vehicleEntries: VehicleEntry[];
  addAgreement: (agreement: Omit<Agreement, 'id'>) => void;
  updateAgreement: (agreement: Agreement) => void;
  deleteAgreement: (id: string) => void;
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (service: Service) => void;
  deleteService: (id: string) => void;
  addVehicleEntry: (entry: Omit<VehicleEntry, 'id'>) => void;
  updateVehicleEntry: (entry: VehicleEntry) => void;
  deleteVehicleEntry: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const { toast } = useToast();
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [vehicleEntries, setVehicleEntries] = useState<VehicleEntry[]>([]);

  const addAgreement = (agreement: Omit<Agreement, 'id'>) => {
    const newAgreement = {
      ...agreement,
      id: Math.random().toString(36).substr(2, 9),
    };
    setAgreements([...agreements, newAgreement]);
    toast({
      title: "Convênio adicionado",
      description: `${newAgreement.name} foi adicionado com sucesso.`,
    });
  };

  const updateAgreement = (agreement: Agreement) => {
    setAgreements(agreements.map(a => a.id === agreement.id ? agreement : a));
    toast({
      title: "Convênio atualizado",
      description: `${agreement.name} foi atualizado com sucesso.`,
    });
  };

  const deleteAgreement = (id: string) => {
    const agreement = agreements.find(a => a.id === id);
    setAgreements(agreements.filter(a => a.id !== id));
    toast({
      title: "Convênio removido",
      description: agreement ? `${agreement.name} foi removido.` : "Convênio removido com sucesso.",
      variant: "destructive",
    });
  };

  const addService = (service: Omit<Service, 'id'>) => {
    const newService = {
      ...service,
      id: Math.random().toString(36).substr(2, 9),
    };
    setServices([...services, newService]);
    toast({
      title: "Serviço adicionado",
      description: `${newService.name} foi adicionado com sucesso.`,
    });
  };

  const updateService = (service: Service) => {
    setServices(services.map(s => s.id === service.id ? service : s));
    toast({
      title: "Serviço atualizado",
      description: `${service.name} foi atualizado com sucesso.`,
    });
  };

  const deleteService = (id: string) => {
    const service = services.find(s => s.id === id);
    setServices(services.filter(s => s.id !== id));
    toast({
      title: "Serviço removido",
      description: service ? `${service.name} foi removido.` : "Serviço removido com sucesso.",
      variant: "destructive",
    });
  };

  const addVehicleEntry = (entry: Omit<VehicleEntry, 'id'>) => {
    const newEntry = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9),
    };
    setVehicleEntries([...vehicleEntries, newEntry]);
    toast({
      title: "Veículo registrado",
      description: `Veículo ${newEntry.licensePlate} registrado com sucesso.`,
    });
  };

  const updateVehicleEntry = (entry: VehicleEntry) => {
    setVehicleEntries(vehicleEntries.map(e => e.id === entry.id ? entry : e));
    toast({
      title: "Registro atualizado",
      description: `Registro do veículo ${entry.licensePlate} atualizado com sucesso.`,
    });
  };

  const deleteVehicleEntry = (id: string) => {
    const entry = vehicleEntries.find(e => e.id === id);
    setVehicleEntries(vehicleEntries.filter(e => e.id !== id));
    toast({
      title: "Registro removido",
      description: entry ? `Registro do veículo ${entry.licensePlate} removido.` : "Registro removido com sucesso.",
      variant: "destructive",
    });
  };

  const value = {
    agreements,
    services,
    vehicleEntries,
    addAgreement,
    updateAgreement,
    deleteAgreement,
    addService,
    updateService,
    deleteService,
    addVehicleEntry,
    updateVehicleEntry,
    deleteVehicleEntry,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
