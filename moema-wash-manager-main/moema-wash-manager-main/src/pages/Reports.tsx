
import { FC, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from "date-fns";
import { CalendarIcon } from "lucide-react";
import PageContainer from '@/components/layout/PageContainer';
import { useAppContext } from '@/context/AppContext';

const Reports: FC = () => {
  const { vehicleEntries, agreements, services } = useAppContext();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTab, setSelectedTab] = useState<string>("day");

  // Get date range based on selected tab
  const getDateRange = () => {
    if (!selectedDate) return { start: new Date(), end: new Date() };
    
    switch (selectedTab) {
      case "week":
        return {
          start: startOfWeek(selectedDate, { weekStartsOn: 0 }),
          end: endOfWeek(selectedDate, { weekStartsOn: 0 })
        };
      case "month":
        return {
          start: startOfMonth(selectedDate),
          end: endOfMonth(selectedDate)
        };
      case "year":
        return {
          start: startOfYear(selectedDate),
          end: endOfYear(selectedDate)
        };
      default: // day
        return {
          start: selectedDate,
          end: selectedDate
        };
    }
  };

  const dateRange = getDateRange();
  
  // Filter entries by date range
  const filteredEntries = selectedDate 
    ? vehicleEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        
        // For day view, compare year, month and day
        if (selectedTab === "day") {
          return entryDate.getDate() === selectedDate.getDate() && 
                 entryDate.getMonth() === selectedDate.getMonth() && 
                 entryDate.getFullYear() === selectedDate.getFullYear();
        }
        
        // For other views, check if date is within range
        return isWithinInterval(entryDate, { 
          start: dateRange.start,
          end: dateRange.end
        });
      })
    : [];

  // Calculate total by payment method
  const paymentTotals = filteredEntries.reduce(
    (acc, entry) => {
      acc[entry.paymentMethod] += entry.totalAmount;
      return acc;
    },
    { card: 0, cash: 0, pix: 0 }
  );
  
  // Calculate total overall
  const totalRevenue = filteredEntries.reduce((sum, entry) => sum + entry.totalAmount, 0);

  // Calculate services breakdown
  const servicesBreakdown = filteredEntries.reduce((acc, entry) => {
    entry.services.forEach(service => {
      if (!acc[service.serviceName]) {
        acc[service.serviceName] = {
          count: 0,
          total: 0
        };
      }
      acc[service.serviceName].count++;
      acc[service.serviceName].total += service.price;
    });
    return acc;
  }, {} as Record<string, { count: number, total: number }>);

  // Calculate agreement breakdown with services
  const agreementBreakdown = filteredEntries.reduce((acc, entry) => {
    const agreementId = entry.agreementId;
    if (agreementId) {
      if (!acc[agreementId]) {
        acc[agreementId] = {
          name: entry.agreementName || "Desconhecido",
          count: 0,
          total: 0,
          services: {} as Record<string, { count: number, total: number }>
        };
      }
      
      acc[agreementId].count++;
      acc[agreementId].total += entry.totalAmount;
      
      // Track services for this agreement
      entry.services.forEach(service => {
        const serviceId = service.serviceId;
        if (!acc[agreementId].services[serviceId]) {
          acc[agreementId].services[serviceId] = {
            count: 0,
            total: 0
          };
        }
        acc[agreementId].services[serviceId].count++;
        acc[agreementId].services[serviceId].total += service.price;
      });
    }
    return acc;
  }, {} as Record<string, { 
    name: string, 
    count: number, 
    total: number, 
    services: Record<string, { count: number, total: number }>
  }>);

  // Get the formatted date range for display
  const getFormattedDateRange = () => {
    if (!selectedDate) return "";
    
    if (selectedTab === "day") {
      return format(selectedDate, "dd/MM/yyyy");
    }
    
    return `${format(dateRange.start, "dd/MM/yyyy")} - ${format(dateRange.end, "dd/MM/yyyy")}`;
  };
  
  const handleTabChange = (value: string) => {
    setSelectedTab(value);
  };

  return (
    <PageContainer 
      title="Relatórios" 
      description="Visualize relatórios de fechamento do lava-jato."
    >
      <div className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs 
            defaultValue="day" 
            value={selectedTab}
            onValueChange={handleTabChange}
            className="w-full sm:w-auto"
          >
            <TabsList className="grid grid-cols-4 w-full sm:w-[400px]">
              <TabsTrigger value="day">Dia</TabsTrigger>
              <TabsTrigger value="week">Semana</TabsTrigger>
              <TabsTrigger value="month">Mês</TabsTrigger>
              <TabsTrigger value="year">Ano</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="flex-shrink-0">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full sm:w-[240px] justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? getFormattedDateRange() : <span>Selecione uma data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {selectedDate && (
        <>
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Geral</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  R$ {totalRevenue.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {filteredEntries.length} veículos
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Cartão</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  R$ {paymentTotals.card.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {filteredEntries.filter(e => e.paymentMethod === 'card').length} pagamentos
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Dinheiro</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  R$ {paymentTotals.cash.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {filteredEntries.filter(e => e.paymentMethod === 'cash').length} pagamentos
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">PIX</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  R$ {paymentTotals.pix.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {filteredEntries.filter(e => e.paymentMethod === 'pix').length} pagamentos
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Serviços do Período</CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(servicesBreakdown).length > 0 ? (
                  <div className="space-y-2">
                    {Object.entries(servicesBreakdown).map(([name, data]) => (
                      <div key={name} className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({data.count} {data.count === 1 ? 'vez' : 'vezes'})
                          </span>
                        </div>
                        <span className="font-medium">
                          R$ {data.total.toFixed(2)}
                        </span>
                      </div>
                    ))}
                    <div className="h-px bg-border my-2" />
                    <div className="flex justify-between items-center font-medium">
                      <span>Total</span>
                      <span>R$ {totalRevenue.toFixed(2)}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    Nenhum serviço registrado neste período.
                  </p>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Convênios do Período</CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(agreementBreakdown).length > 0 ? (
                  <div className="space-y-4">
                    {Object.entries(agreementBreakdown).map(([id, data]) => (
                      <div key={id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{data.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({data.count} {data.count === 1 ? 'veículo' : 'veículos'})
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span>Total:</span>
                          <span>R$ {data.total.toFixed(2)}</span>
                        </div>
                        
                        {/* Services for this agreement */}
                        <div className="ml-4 space-y-1 border-l-2 border-gray-200 pl-3 mt-2">
                          <span className="text-xs font-medium text-gray-500">Serviços realizados:</span>
                          {Object.entries(data.services).map(([serviceId, serviceData]) => {
                            // Find service name
                            const serviceName = services.find(s => s.id === serviceId)?.name || 
                                              vehicleEntries.flatMap(e => e.services)
                                              .find(s => s.serviceId === serviceId)?.serviceName || 
                                              "Desconhecido";
                            
                            return (
                              <div key={serviceId} className="flex justify-between text-xs">
                                <span>{serviceName} ({serviceData.count}x)</span>
                                <span>R$ {serviceData.total.toFixed(2)}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    Nenhum convênio registrado neste período.
                  </p>
                )}
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between items-center font-medium">
                    <span>Clientes sem convênio:</span>
                    <span>
                      {filteredEntries.filter(e => !e.agreementId).length} veículos
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-1">
                    <span>Valor total:</span>
                    <span>
                      R$ {filteredEntries
                        .filter(e => !e.agreementId)
                        .reduce((sum, e) => sum + e.totalAmount, 0)
                        .toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </PageContainer>
  );
};

export default Reports;
