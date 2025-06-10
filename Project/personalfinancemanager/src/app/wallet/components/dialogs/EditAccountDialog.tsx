'use client';

import { ExtendedAccount } from '@/types/database.types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from 'lucide-react';

interface EditAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingAccount: ExtendedAccount | null;
  formData: {
    name: string;
    type_id: string;
    currency_id: string;
    balance: string;
    payment_method_ids: string[];
  };
  onFormDataChange: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  availablePaymentMethods: Array<{
    id: string;
    name: string;
    card_number: string;
    provider: {
      icon: {
        path: string;
        name: string;
      }
    }
  }>;
  onPaymentMethodToggle: (methodId: string) => void;
  onNewPaymentMethodClick: () => void;
}

export default function EditAccountDialog({
  isOpen,
  onOpenChange,
  editingAccount,
  formData,
  onFormDataChange,
  onSubmit,
  availablePaymentMethods,
  onPaymentMethodToggle,
  onNewPaymentMethodClick
}: EditAccountDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="pb-3">
          <DialogTitle>
            Account Bewerken
          </DialogTitle>
          <DialogDescription>
            Pas de gegevens van het account aan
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
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Type</Label>
              <div className="h-9 px-3 flex items-center border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm">
                {editingAccount?.type.name}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Valuta</Label>
              <div className="h-9 px-3 flex items-center border border-gray-300 rounded-lg bg-gray-50 text-gray-600 text-sm">
                {editingAccount?.currency.code}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-900">Saldo</Label>
              <Input
                type="number"
                value={formData.balance}
                onChange={(e) => onFormDataChange({ ...formData, balance: e.target.value })}
                className="h-9 bg-white border-gray-300 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium text-gray-900">Betaalmethoden</Label>
                <span className="text-xs text-gray-500">
                  {editingAccount?.type.name === 'Spaarrekening' ? 'Max. 1 kaart' : 'Max. 2 kaarten'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {editingAccount?.payment_methods.map((method) => (
                  <div
                    key={method.id}
                    className="flex items-center justify-between p-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={method.provider.icon?.path || '/fallback.png'}
                        alt={method.provider.icon?.name || 'icon'}
                        className="w-10 h-7 object-contain"
                      />
                      <span className="text-sm text-gray-900 font-mono">
                        {method.card_number.replace(/(\d{4})/g, '$1 ').trim()}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onPaymentMethodToggle(method.id)}
                      className="text-red-600 hover:text-red-700 h-8 w-8 p-0.5"
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                ))}

                {formData.payment_method_ids.length < (editingAccount?.type.name === 'Spaarrekening' ? 1 : 2) && (
                  <div
                    onClick={onNewPaymentMethodClick}
                    className="flex items-center justify-between p-2 border border-dashed border-gray-300 rounded-lg bg-white hover:bg-gray-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-7 flex items-center justify-center">
                        <Plus className="h-5 w-5 text-gray-400" />
                      </div>
                      <span className="text-sm text-gray-600">
                        Nieuwe kaart toevoegen
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNewPaymentMethodClick();
                      }}
                      className="text-gray-400 hover:text-gray-600 h-8 w-8"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {availablePaymentMethods.length > 0 && (
                  <div className="space-y-2">
                    {availablePaymentMethods.map((method) => (
                      <div
                        key={method.id}
                        onClick={() => onPaymentMethodToggle(method.id)}
                        className="flex items-center justify-between p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={method.provider.icon?.path || '/fallback.png'}
                            alt={method.provider.icon?.name || 'icon'}
                            className="w-10 h-7 object-contain"
                          />
                          <span className="text-sm text-gray-900 font-mono">
                            {method.card_number.replace(/(\d{4})/g, '$1 ').trim()}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPaymentMethodToggle(method.id);
                          }}
                          className="text-gray-600 hover:text-gray-900 h-8 w-8"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
            >
              Opslaan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 