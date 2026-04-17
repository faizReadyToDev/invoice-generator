import React from 'react';
import { ChefHat, FileText } from 'lucide-react';

export default function InvoiceHeader() {
  return (
    <div className="flex items-center gap-4 pb-6 border-b">
      <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-primary-foreground shadow-lg">
        <ChefHat className="w-8 h-8" />
      </div>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Healthy Chef</h1>
        <p className="text-muted-foreground flex items-center gap-1.5 mt-0.5">
          <FileText className="w-4 h-4" />
          New Invoice
        </p>
      </div>
    </div>
  );
}
