import React from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { User, Phone, Mail, MapPin } from 'lucide-react';

export default function CustomerForm({ customer, onChange }) {
  const handleChange = (e) => {
    onChange({ ...customer, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="fullName" className="flex items-center gap-1.5">
          <User className="w-4 h-4" /> Full Name
        </Label>
        <Input
          id="fullName"
          name="fullName"
          placeholder="e.g., John Smith"
          value={customer.fullName}
          onChange={handleChange}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="flex items-center gap-1.5">
          <Phone className="w-4 h-4" /> Phone
        </Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder="e.g., +1 234 567 8900"
          value={customer.phone}
          onChange={handleChange}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="flex items-center gap-1.5">
          <Mail className="w-4 h-4" /> Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="e.g., john@example.com"
          value={customer.email}
          onChange={handleChange}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="billingAddress" className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4" /> Billing Address
        </Label>
        <Input
          id="billingAddress"
          name="billingAddress"
          placeholder="e.g., 123 Main St, City, Country"
          value={customer.billingAddress}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
