import React, { useState, useEffect, useMemo } from 'react';
import { generateInvoicePDF } from '../../lib/generatePDF';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import { Separator } from '../../components/ui/separator';
import { Download, FileText, TrendingUp, Users, IndianRupee, Eye } from 'lucide-react';

// ─── Stat Card ───────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <Card className="flex-1 min-w-[160px]">
      <CardContent className="pt-5">
        <div className="flex items-center gap-3 mb-2">
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
        <p className="text-2xl font-bold">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

// ─── Invoice Detail Modal ────────────────────────────────
function InvoiceDetailModal({ invoice }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Eye className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Invoice {invoice.meta?.invoiceNumber}
          </DialogTitle>
        </DialogHeader>

        {/* Customer */}
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Customer</p>
          <p className="font-medium">{invoice.customer?.fullName}</p>
          {invoice.customer?.email && <p className="text-muted-foreground">{invoice.customer.email}</p>}
          {invoice.customer?.phone && <p className="text-muted-foreground">{invoice.customer.phone}</p>}
          {invoice.customer?.billingAddress && <p className="text-muted-foreground">{invoice.customer.billingAddress}</p>}
        </div>

        <Separator />

        {/* Meta */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground text-xs uppercase tracking-wider">Invoice Date</p>
            <p className="font-medium">{invoice.meta?.invoiceDate}</p>
          </div>
          {invoice.meta?.dueDate && (
            <div>
              <p className="text-muted-foreground text-xs uppercase tracking-wider">Due Date</p>
              <p className="font-medium">{invoice.meta.dueDate}</p>
            </div>
          )}
        </div>

        <Separator />

        {/* Line Items */}
        <div className="space-y-2">
          <p className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Line Items</p>
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">GST</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.lineItems?.map((row, i) => (
                  <TableRow key={i}>
                    <TableCell>{row.name}</TableCell>
                    <TableCell className="text-right">{row.quantity}</TableCell>
                    <TableCell className="text-right">Rs.{parseFloat(row.price).toFixed(2)}</TableCell>
                    <TableCell className="text-right">{row.gst}%</TableCell>
                    <TableCell className="text-right font-medium">Rs.{parseFloat(row.rowTotal).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-lg border bg-muted/30 p-4 space-y-2 text-sm">
          {[
            ['Subtotal', invoice.subtotal],
            ['Total Discount', invoice.totalDiscount, 'text-orange-500'],
            ['Total GST', invoice.totalGst, 'text-blue-500'],
          ].map(([label, val, cls = '']) => (
            <div key={label} className={`flex justify-between ${cls}`}>
              <span className="text-muted-foreground">{label}</span>
              <span>Rs.{parseFloat(val || 0).toFixed(2)}</span>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between font-bold text-base text-green-600">
            <span>Grand Total</span>
            <span>Rs.{parseFloat(invoice.grandTotal || 0).toFixed(2)}</span>
          </div>
        </div>

        {/* Download */}
        <Button className="w-full" onClick={() => generateInvoicePDF(invoice)}>
          <Download className="w-4 h-4 mr-2" /> Download PDF
        </Button>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ───────────────────────────────────────────
export default function InvoiceHistory() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const res = await fetch('/api/invoices');
        if (!res.ok) throw new Error('Failed to fetch invoices');
        const data = await res.json();
        setInvoices(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  const stats = useMemo(() => {
    const total = invoices.length;
    const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    const uniqueCustomers = new Set(invoices.map((inv) => inv.customer?.fullName)).size;
    const avgInvoice = total > 0 ? totalRevenue / total : 0;
    return { total, totalRevenue, uniqueCustomers, avgInvoice };
  }, [invoices]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <FileText className="w-7 h-7 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoice History</h1>
          <p className="text-muted-foreground text-sm">All saved invoices</p>
        </div>
      </div>

      {/* Stats Row */}
      {!loading && !error && (
        <div className="flex flex-wrap gap-4">
          <StatCard
            icon={FileText}
            label="Total Invoices"
            value={stats.total}
            color="bg-primary"
          />
          <StatCard
            icon={IndianRupee}
            label="Total Revenue"
            value={`Rs.${stats.totalRevenue.toFixed(2)}`}
            sub="across all invoices"
            color="bg-green-600"
          />
          <StatCard
            icon={Users}
            label="Unique Customers"
            value={stats.uniqueCustomers}
            color="bg-blue-600"
          />
          <StatCard
            icon={TrendingUp}
            label="Avg. Invoice Value"
            value={`Rs.${stats.avgInvoice.toFixed(2)}`}
            color="bg-purple-600"
          />
        </div>
      )}

      {/* Table */}
      {loading && <p className="text-muted-foreground">Loading invoices...</p>}
      {error && <p className="text-destructive">Error: {error}</p>}

      {!loading && !error && invoices.length === 0 && (
        <div className="text-center py-20 border-2 border-dashed rounded-xl text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">No invoices yet</p>
          <p className="text-sm">Create your first invoice to see it here.</p>
        </div>
      )}

      {!loading && !error && invoices.length > 0 && (
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead className="text-right">Grand Total</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv._id}>
                  <TableCell className="font-medium">
                    <Badge variant="outline">{inv.meta?.invoiceNumber}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{inv.customer?.fullName}</p>
                      {inv.customer?.email && (
                        <p className="text-xs text-muted-foreground">{inv.customer.email}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {inv.meta?.invoiceDate}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{inv.lineItems?.length || 0} item{inv.lineItems?.length !== 1 ? 's' : ''}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold text-green-600">
                    Rs.{parseFloat(inv.grandTotal || 0).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <InvoiceDetailModal invoice={inv} />
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => generateInvoicePDF(inv)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
