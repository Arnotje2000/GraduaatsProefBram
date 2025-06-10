'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface NewPaymentMethodDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: {
    card_number: string;
    provider_id: string;
  };
  onFormDataChange: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function NewPaymentMethodDialog({
  isOpen,
  onOpenChange,
  formData,
  onFormDataChange,
  onSubmit
}: NewPaymentMethodDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="pb-3">
          <DialogTitle>
            Nieuwe Kaart Toevoegen
          </DialogTitle>
          <DialogDescription>
            Vul de gegevens in voor de nieuwe kaart
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit}>
          <div className="grid grid-cols-1 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Provider</Label>
              <Select
                value={formData.provider_id}
                onValueChange={(value) => onFormDataChange({ ...formData, provider_id: value })}
              >
                <SelectTrigger className="h-9 bg-white border-gray-300 rounded-lg">
                  <SelectValue placeholder="Selecteer een provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="d2d4caa8-f128-4c3d-af5e-0ff8189d6f31">Visa</SelectItem>
                  <SelectItem value="d2d4caa8-f128-4c3d-af5e-0ff8189d6f32">Mastercard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Kaartnummer</Label>
              <Input
                value={formData.card_number}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 16);
                  onFormDataChange({ ...formData, card_number: value });
                }}
                placeholder="1234 5678 9012 3456"
                className="h-9 bg-white border-gray-300 rounded-lg font-mono"
                maxLength={16}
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
              disabled={!formData.card_number || !formData.provider_id}
            >
              Toevoegen
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 