import { FC, useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { Agreement, Service, VehicleEntry, PaymentMethod } from '@/types';
import { useAppContext } from '@/context/AppContext';

interface VehicleEntryFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<VehicleEntry, 'id'>) => void;
  entry?: VehicleEntry;
}

interface FormData {
  licensePlate: string;
  date: Date;
  agreementId: string | null;
  paymentMethod: PaymentMethod;
  selectedServices: Record<string, boolean>;
  isPaid: boolean;
}

const VehicleEntryForm: FC<VehicleEntryFormProps> = ({ isOpen, onClose, onSubmit, entry }) => {
  const { agreements, services } = useAppContext();
  const [totalAmount, setTotalAmount] = useState(0);
  const [selectedServices, setSelectedServices] = useState<Record<string, boolean>>({});

  const { register, handleSubmit, control, watch, setValue, formState: { errors }, reset } = useForm<FormData>({
    defaultValues: entry ? {
      licensePlate: entry.licensePlate,
      date: entry.date,
      agreementId: entry.agreementId,
      paymentMethod: entry.paymentMethod,
      isPaid: entry.isPaid,
      selectedServices: entry.services.reduce((acc, service) => {
        acc[service.serviceId] = true;
        return acc;
      }, {} as Record<string, boolean>),
    } : {
      licensePlate: '',
      date: new Date(),
      agreementId: null,
      paymentMethod: 'card',
      isPaid: false,
      selectedServices: {},
    },
  });

  const watchedSelectedServices = watch('selectedServices');
  const watchedAgreementId = watch('agreementId');

  useEffect(() => {
    // Calculate total amount based on selected services
    let total = 0;
    
    Object.entries(watchedSelectedServices || {}).forEach(([serviceId, isSelected]) => {
      if (isSelected) {
        const service = services.find(s => s.id === serviceId);
        if (service) {
          total += service.price;
        }
      }
    });
    
    setTotalAmount(total);
  }, [watchedSelectedServices, services]);

  const onFormSubmit = (data: FormData) => {
    const selectedServicesList = Object.entries(data.selectedServices || {})
      .filter(([_, isSelected]) => isSelected)
      .map(([serviceId]) => {
        const service = services.find(s => s.id === serviceId);
        return {
          serviceId,
          serviceName: service?.name || '',
          price: service?.price || 0,
        };
      });

    const agreementDetails = data.agreementId 
      ? agreements.find(a => a.id === data.agreementId) 
      : null;
      
    const vehicleEntry: Omit<VehicleEntry, 'id'> = {
      date: data.date,
      licensePlate: data.licensePlate,
      agreementId: data.agreementId,
      agreementName: agreementDetails?.name || null,
      services: selectedServicesList,
      totalAmount,
      paymentMethod: data.paymentMethod,
      isPaid: data.isPaid, // Include the isPaid field here
    };

    onSubmit(vehicleEntry);
    reset();
    onClose();
  };

  const handleSelectService = (serviceId: string, checked: boolean) => {
    const updatedSelectedServices = { 
      ...watchedSelectedServices,
      [serviceId]: checked 
    };
    setValue('selectedServices', updatedSelectedServices);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{entry ? 'Editar Registro de Veículo' : 'Novo Registro de Veículo'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="licensePlate">Placa</Label>
                <Input
                  id="licensePlate"
                  {...register("licensePlate", { required: "Placa é obrigatória" })}
                  placeholder="ABC1234"
                  className="uppercase"
                />
                {errors.licensePlate && (
                  <p className="text-sm text-red-500">{errors.licensePlate.message}</p>
                )}
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="date">Data</Label>
                <Controller
                  control={control}
                  name="date"
                  render={({ field }) => (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? format(field.value, "dd/MM/yyyy") : <span>Selecione a data</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                />
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="agreement">Convênio</Label>
              <Controller
                control={control}
                name="agreementId"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || "null"}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um convênio (opcional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="null">Nenhum convênio</SelectItem>
                      {agreements.map((agreement) => (
                        <SelectItem key={agreement.id} value={agreement.id}>
                          {agreement.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            
            <div className="grid gap-2">
              <Label>Serviços</Label>
              <Card>
                <CardContent className="pt-4 grid gap-3">
                  {services.map((service) => (
                    <div key={service.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`service-${service.id}`}
                          checked={watchedSelectedServices?.[service.id] || false}
                          onCheckedChange={(checked) => 
                            handleSelectService(service.id, checked as boolean)
                          }
                        />
                        <Label htmlFor={`service-${service.id}`} className="text-sm font-normal">
                          {service.name}
                        </Label>
                      </div>
                      <span className="text-sm">
                        R$ {service.price.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  
                  {services.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Nenhum serviço cadastrado. Adicione serviços na seção de Serviços.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="paymentMethod">Forma de Pagamento</Label>
              <Controller
                control={control}
                name="paymentMethod"
                rules={{ required: "Forma de pagamento é obrigatória" }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a forma de pagamento" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="card">Cartão</SelectItem>
                      <SelectItem value="cash">Dinheiro</SelectItem>
                      <SelectItem value="pix">PIX</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.paymentMethod && (
                <p className="text-sm text-red-500">{errors.paymentMethod.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="isPaid"
                  {...register("isPaid")}
                />
                <Label htmlFor="isPaid" className="text-sm font-normal">
                  Pagamento já realizado
                </Label>
              </div>
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <span className="font-medium">Total:</span>
              <span className="text-lg font-bold">
                R$ {totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button 
              type="submit"
              disabled={services.length > 0 && Object.values(watchedSelectedServices || {}).filter(Boolean).length === 0}
            >
              {entry ? 'Atualizar' : 'Registrar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default VehicleEntryForm;
