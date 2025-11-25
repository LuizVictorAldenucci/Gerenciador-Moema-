
import { FC, useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import PageContainer from '@/components/layout/PageContainer';
import VehicleEntryForm from '@/components/vehicles/VehicleEntryForm';
import { useAppContext } from '@/context/AppContext';
import { VehicleEntry, PaymentMethod } from '@/types';
import { Plus, Edit, Trash2, Check, X } from 'lucide-react';

const getPaymentMethodLabel = (method: PaymentMethod): string => {
  switch(method) {
    case 'card': return 'Cartão';
    case 'cash': return 'Dinheiro';
    case 'pix': return 'PIX';
    default: return method;
  }
};

const getPaymentMethodColor = (method: PaymentMethod): string => {
  switch(method) {
    case 'card': return 'bg-blue-100 text-blue-800';
    case 'cash': return 'bg-green-100 text-green-800';
    case 'pix': return 'bg-purple-100 text-purple-800';
    default: return '';
  }
};

const Vehicles: FC = () => {
  const { vehicleEntries, addVehicleEntry, updateVehicleEntry, deleteVehicleEntry } = useAppContext();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<VehicleEntry | undefined>(undefined);
  const [entryToDelete, setEntryToDelete] = useState<string | undefined>(undefined);

  const handleAddClick = () => {
    setSelectedEntry(undefined);
    setIsFormOpen(true);
  };

  const handleEditClick = (entry: VehicleEntry) => {
    setSelectedEntry(entry);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (entryId: string) => {
    setEntryToDelete(entryId);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = (data: Omit<VehicleEntry, 'id'>) => {
    if (selectedEntry) {
      updateVehicleEntry({ ...data, id: selectedEntry.id });
    } else {
      addVehicleEntry(data);
    }
    setIsFormOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (entryToDelete) {
      deleteVehicleEntry(entryToDelete);
    }
    setIsDeleteDialogOpen(false);
  };

  const togglePaymentStatus = (entry: VehicleEntry) => {
    updateVehicleEntry({ ...entry, isPaid: !entry.isPaid });
  };

  return (
    <PageContainer 
      title="Registro de Veículos" 
      description="Registre a entrada de veículos e os serviços realizados."
    >
      <div className="flex justify-end mb-4">
        <Button onClick={handleAddClick}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Registro
        </Button>
      </div>

      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Placa</TableHead>
              <TableHead>Convênio</TableHead>
              <TableHead>Serviços</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicleEntries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>
                  {new Date(entry.date).toLocaleDateString()}
                </TableCell>
                <TableCell className="font-medium uppercase">{entry.licensePlate}</TableCell>
                <TableCell>{entry.agreementName || "Nenhum"}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    {entry.services.map(service => (
                      <span key={service.serviceId} className="text-xs">
                        {service.serviceName}
                      </span>
                    ))}
                  </div>
                </TableCell>
                <TableCell>R$ {entry.totalAmount.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge className={getPaymentMethodColor(entry.paymentMethod)}>
                    {getPaymentMethodLabel(entry.paymentMethod)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button 
                    variant={entry.isPaid ? "outline" : "ghost"} 
                    size="sm"
                    className={`${entry.isPaid ? "bg-green-100 hover:bg-green-200 text-green-800" : "bg-red-100 hover:bg-red-200 text-red-800"} gap-1`}
                    onClick={() => togglePaymentStatus(entry)}
                  >
                    {entry.isPaid ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span className="hidden sm:inline">Pago</span>
                      </>
                    ) : (
                      <>
                        <X className="h-4 w-4" />
                        <span className="hidden sm:inline">Pendente</span>
                      </>
                    )}
                  </Button>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(entry)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(entry.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {vehicleEntries.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  Nenhum registro de veículo encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <VehicleEntryForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        entry={selectedEntry}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  );
};

export default Vehicles;
