'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AccountType {
  id: string;
  name: string;
  description: string | null;
}

interface CreateAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: {
    name: string;
    type_id: string;
    currency_id: string;
    balance: string;
    payment_method_ids: string[];
  };
  onFormDataChange: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  accountTypes: AccountType[];
}

export default function CreateAccountDialog({
  isOpen,
  onOpenChange,
  formData,
  onFormDataChange,
  onSubmit,
  accountTypes
}: CreateAccountDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="pb-3">
          <DialogTitle>
            Nieuwe Rekening
          </DialogTitle>
          <DialogDescription>
            Vul de gegevens in voor de nieuwe rekening
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit}>
          <div className="grid grid-cols-1 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Naam</Label>
              <Input
                value={formData.name}
                onChange={(e) => onFormDataChange({ ...formData, name: e.target.value })}
                className="h-9 bg-white border-gray-300 rounded-lg"
                placeholder="Bijv. Gezamenlijke Rekening"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Type</Label>
              <Select
                value={formData.type_id}
                onValueChange={(value) => onFormDataChange({ ...formData, type_id: value })}
              >
                <SelectTrigger className="h-9 bg-white border-gray-300 rounded-lg">
                  <SelectValue placeholder="Selecteer een type" />
                </SelectTrigger>
                <SelectContent>
                  {accountTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Valuta</Label>
              <Select
                value={formData.currency_id}
                onValueChange={(value) => onFormDataChange({ ...formData, currency_id: value })}
              >
                <SelectTrigger className="h-9 bg-white border-gray-300 rounded-lg">
                  <SelectValue placeholder="Selecteer een valuta" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="28d70671-5a42-426b-9cad-e7f6db02b18f">EUR</SelectItem>
                  <SelectItem value="1dc7bf5d-dacb-489f-81a7-c81c648d2db8">USD</SelectItem>
                  <SelectItem value="1530a592-2c9c-4697-8612-c0699eb175d8">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Saldo</Label>
              <Input
                type="number"
                value={formData.balance}
                onChange={(e) => onFormDataChange({ ...formData, balance: e.target.value })}
                className="h-9 bg-white border-gray-300 rounded-lg"
                placeholder="0.00"
              />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 rounded-lg border border-gray-300 text-gray-900 bg-white hover:bg-gray-50"
              variant="outline"
            >
              Annuleren
            </Button>
            <Button 
              type="submit" 
              className="h-9 px-4 rounded-lg bg-black text-white hover:bg-gray-900"
              disabled={!formData.name || !formData.type_id || !formData.currency_id || !formData.balance}
            >
              Aanmaken
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 