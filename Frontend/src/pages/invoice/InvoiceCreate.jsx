import React, { useState } from 'react';
import InvoiceHeader from '../../components/invoice/InvoiceHeader';
import InvoiceMeta from '../../components/invoice/InvoiceMeta';
import CustomerForm from '../../components/invoice/CustomerForm';
import LineItems from '../../components/invoice/LineItems';
import InvoiceSummary from '../../components/invoice/InvoiceSummary';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Separator } from '../../components/ui/separator';
import { generateInvoicePDF } from '../../lib/generatePDF';
import { useNavigate } from 'react-router-dom';
import { Download, Save } from 'lucide-react';

const today = new Date().toISOString().split('T')[0];

export default function InvoiceCreate() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    billingAddress: '',
  });

  const [meta, setMeta] = useState({
    invoiceNumber: `INV-${Date.now().toString().slice(-5)}`,
    invoiceDate: today,
    dueDate: '',
  });

  const [lineItems, setLineItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedInvoice, setSavedInvoice] = useState(null);

  const validate = () => {
    if (!customer.fullName.trim()) {
      alert('Please enter the customer full name.');
      return false;
    }
    if (lineItems.length === 0) {
      alert('Please add at least one line item.');
      return false;
    }
    if (lineItems.some((r) => !r.itemId)) {
      alert('Each line item must have an item selected.');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer, meta, lineItems }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save invoice');
      setSavedInvoice(data);
      return data;
    } catch (err) {
      alert(err.message);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAndDownload = async (e) => {
    e.preventDefault();
    const invoice = savedInvoice || (await handleSave());
    if (invoice) {
      generateInvoicePDF(invoice);
    }
  };

  const handleDownloadExisting = () => {
    if (savedInvoice) generateInvoicePDF(savedInvoice);
  };

  return (
    <form onSubmit={handleSaveAndDownload} className="max-w-3xl mx-auto space-y-8">
      <InvoiceHeader />

      {/* Invoice Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Invoice Details</CardTitle>
        </CardHeader>
        <CardContent>
          <InvoiceMeta meta={meta} onChange={setMeta} />
        </CardContent>
      </Card>

      {/* Customer Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Customer Details</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomerForm customer={customer} onChange={setCustomer} />
        </CardContent>
      </Card>

      {/* Line Items */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Line Items</CardTitle>
        </CardHeader>
        <CardContent>
          <LineItems lineItems={lineItems} onChange={setLineItems} />
        </CardContent>
      </Card>

      {/* Invoice Summary */}
      {lineItems.length > 0 && (
        <InvoiceSummary lineItems={lineItems} />
      )}

      {/* Saved confirmation */}
      {savedInvoice && (
        <div className="flex items-center gap-3 p-4 rounded-lg border border-green-500 bg-green-50 text-green-700 text-sm font-medium">
          ✅ Invoice <strong>{savedInvoice.meta.invoiceNumber}</strong> saved to database!
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="ml-auto border-green-600 text-green-700 hover:bg-green-100"
            onClick={handleDownloadExisting}
          >
            <Download className="w-4 h-4 mr-1" /> Download Again
          </Button>
        </div>
      )}

      {/* Footer Actions */}
      <Card>
        <Separator />
        <CardFooter className="flex justify-between pt-6 gap-3 flex-wrap">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            ← Back
          </Button>
          <div className="flex gap-3">
            {!savedInvoice && (
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={async () => { await handleSave(); }}
              >
                <Save className="w-4 h-4 mr-2" />
                Save Only
              </Button>
            )}
            <Button type="submit" disabled={isSubmitting}>
              <Download className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Saving...' : 'Save & Download PDF'}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </form>
  );
}
