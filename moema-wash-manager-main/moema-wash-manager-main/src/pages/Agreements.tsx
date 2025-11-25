
import { FC, useState } from 'react';
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import PageContainer from '@/components/layout/PageContainer';
import AgreementForm from '@/components/agreements/AgreementForm';
import { useAppContext } from '@/context/AppContext';
import { Agreement } from '@/types';
import { Plus, Edit, Trash2 } from 'lucide-react';

const Agreements: FC = () => {
  const { agreements, addAgreement, updateAgreement, deleteAgreement } = useAppContext();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | undefined>(undefined);
  const [agreementToDelete, setAgreementToDelete] = useState<string | undefined>(undefined);

  const handleAddClick = () => {
    setSelectedAgreement(undefined);
    setIsFormOpen(true);
  };

  const handleEditClick = (agreement: Agreement) => {
    setSelectedAgreement(agreement);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (agreementId: string) => {
    setAgreementToDelete(agreementId);
    setIsDeleteDialogOpen(true);
  };

  const handleFormSubmit = (data: Omit<Agreement, 'id'> | Agreement) => {
    if ('id' in data) {
      updateAgreement(data as Agreement);
    } else {
      addAgreement(data);
    }
    setIsFormOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (agreementToDelete) {
      deleteAgreement(agreementToDelete);
    }
    setIsDeleteDialogOpen(false);
  };

  return (
    <PageContainer 
      title="Gerenciar Convênios" 
      description="Adicione, edite ou remova convênios para o lava-jato."
    >
      <div className="flex justify-end mb-4">
        <Button onClick={handleAddClick}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Convênio
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead>Endereço</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agreements.map((agreement) => (
              <TableRow key={agreement.id}>
                <TableCell className="font-medium">{agreement.name}</TableCell>
                <TableCell>{agreement.responsible}</TableCell>
                <TableCell>{agreement.address}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(agreement)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(agreement.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {agreements.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  Nenhum convênio cadastrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <AgreementForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        agreement={selectedAgreement}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este convênio? Esta ação não pode ser desfeita.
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

export default Agreements;
