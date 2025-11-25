
import { FC, ReactNode } from 'react';

interface PageContainerProps {
  children: ReactNode;
  title: string;
  description?: string;
}

const PageContainer: FC<PageContainerProps> = ({ children, title, description }) => {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {description && <p className="text-gray-500 mt-1">{description}</p>}
      </div>
      {children}
    </div>
  );
};

export default PageContainer;
