
import { FC, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Agreement } from '@/types';

interface AgreementFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Agreement, 'id'> | Agreement) => void;
  agreement?: Agreement;
}

const AgreementForm: FC<AgreementFormProps> = ({ isOpen, onClose, onSubmit, agreement }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<Agreement>({
    defaultValues: agreement || {
      name: '',
      responsible: '',
      address: '',
    },
  });

  const onFormSubmit = (data: Omit<Agreement, 'id'> | Agreement) => {
    onSubmit(agreement ? { ...data, id: agreement.id } : data);
    reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{agreement ? 'Editar Convênio' : 'Adicionar Convênio'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                {...register("name", { required: "Nome é obrigatório" })}
                placeholder="Nome do convênio"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="responsible">Responsável</Label>
              <Input
                id="responsible"
                {...register("responsible", { required: "Responsável é obrigatório" })}
                placeholder="Nome do responsável"
              />
              {errors.responsible && (
                <p className="text-sm text-red-500">{errors.responsible.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="address">Endereço</Label>
              <Input
                id="address"
                {...register("address", { required: "Endereço é obrigatório" })}
                placeholder="Endereço do convênio"
              />
              {errors.address && (
                <p className="text-sm text-red-500">{errors.address.message}</p>
              )}
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">{agreement ? 'Atualizar' : 'Adicionar'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AgreementForm;
