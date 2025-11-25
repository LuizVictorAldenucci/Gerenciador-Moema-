
import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Car } from "lucide-react";

const Navbar: FC = () => {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Car className="h-6 w-6 text-carwash-600" />
          <Link to="/" className="text-xl font-bold text-carwash-700">Lava-Jato Moema</Link>
        </div>
        <nav>
          <ul className="flex space-x-1">
            <li>
              <Button asChild variant="ghost">
                <Link to="/">Dashboard</Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="ghost">
                <Link to="/agreements">Convênios</Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="ghost">
                <Link to="/services">Serviços</Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="ghost">
                <Link to="/vehicles">Veículos</Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="ghost">
                <Link to="/reports">Relatórios</Link>
              </Button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
