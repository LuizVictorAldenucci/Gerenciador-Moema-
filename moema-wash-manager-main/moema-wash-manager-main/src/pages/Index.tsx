
import { FC } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PageContainer from '@/components/layout/PageContainer';
import { useAppContext } from '@/context/AppContext';
import { Car, FileText, Percent, WrenchIcon } from 'lucide-react';

const Index: FC = () => {
  const { agreements, services, vehicleEntries } = useAppContext();
  
  // Calculate today's total revenue
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayEntries = vehicleEntries.filter(entry => {
    const entryDate = new Date(entry.date);
    entryDate.setHours(0, 0, 0, 0);
    return entryDate.getTime() === today.getTime();
  });
  
  const todayRevenue = todayEntries.reduce((sum, entry) => sum + entry.totalAmount, 0);
  
  return (
    <PageContainer 
      title="Dashboard" 
      description="Bem-vindo ao sistema de gerenciamento do Lava-Jato Moema."
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Veículos Hoje</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayEntries.length}</div>
            <p className="text-xs text-muted-foreground">
              Veículos atendidos hoje
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturamento Hoje</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ {todayRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Total faturado no dia
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Convênios</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agreements.length}</div>
            <p className="text-xs text-muted-foreground">
              Convênios cadastrados
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Serviços</CardTitle>
            <WrenchIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{services.length}</div>
            <p className="text-xs text-muted-foreground">
              Tipos de serviços disponíveis
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Últimos Veículos</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted">
                <th className="py-2 px-4 text-left">Data</th>
                <th className="py-2 px-4 text-left">Placa</th>
                <th className="py-2 px-4 text-left">Convênio</th>
                <th className="py-2 px-4 text-left">Serviços</th>
                <th className="py-2 px-4 text-left">Total</th>
              </tr>
            </thead>
            <tbody>
              {vehicleEntries.slice(0, 5).map((entry) => (
                <tr key={entry.id} className="border-b hover:bg-muted/50">
                  <td className="py-2 px-4">
                    {new Date(entry.date).toLocaleDateString()}
                  </td>
                  <td className="py-2 px-4 uppercase">{entry.licensePlate}</td>
                  <td className="py-2 px-4">{entry.agreementName || "Nenhum"}</td>
                  <td className="py-2 px-4">{entry.services.length}</td>
                  <td className="py-2 px-4">R$ {entry.totalAmount.toFixed(2)}</td>
                </tr>
              ))}
              {vehicleEntries.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-muted-foreground">
                    Nenhum registro de veículo encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageContainer>
  );
};

export default Index;
