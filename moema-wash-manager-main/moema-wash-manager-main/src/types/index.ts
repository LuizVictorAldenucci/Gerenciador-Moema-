

export interface Agreement {
  id: string;
  name: string;
  responsible: string;
  address: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
}

export type PaymentMethod = 'card' | 'cash' | 'pix';

export interface VehicleEntry {
  id: string;
  date: Date;
  licensePlate: string;
  agreementId: string | null;
  agreementName: string | null;
  services: {
    serviceId: string;
    serviceName: string;
    price: number;
  }[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  isPaid: boolean;
}

