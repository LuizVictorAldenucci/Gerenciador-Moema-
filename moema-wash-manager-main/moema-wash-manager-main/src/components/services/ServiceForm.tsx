
import { FC } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Service } from '@/types';

interface ServiceFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Service, 'id'> | Service) => void;
  service?: Service;
}

const ServiceForm: FC<ServiceFormProps> = ({ isOpen, onClose, onSubmit, service }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<Service>({
    defaultValues: service || {
      name: '',
      price: 0,
    },
  });

  const onFormSubmit = (data: Omit<Service, 'id'> | Service) => {
    onSubmit(service ? { ...data, id: service.id } : data);
    reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{service ? 'Editar Serviço' : 'Adicionar Serviço'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nome do Serviço</Label>
              <Input
                id="name"
                {...register("name", { required: "Nome do serviço é obrigatório" })}
                placeholder="Ex: Lavagem Completa"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="price">Preço (R$)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                {...register("price", { 
                  required: "Preço é obrigatório",
                  valueAsNumber: true,
                  min: { value: 0, message: "O preço não pode ser negativo" }
                })}
                placeholder="50.00"
              />
              {errors.price && (
                <p className="text-sm text-red-500">{errors.price.message}</p>
              )}
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">{service ? 'Atualizar' : 'Adicionar'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceForm;
