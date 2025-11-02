import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface RejectionReasonDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  quotationId?: string;
}

export const RejectionReasonDialog = ({
  open,
  onClose,
  onConfirm,
  quotationId,
}: RejectionReasonDialogProps) => {
  const [reason, setReason] = useState('');

  const handleConfirm = () => {
    onConfirm(reason);
    setReason('');
    onClose();
  };

  const handleClose = () => {
    setReason('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Reject Quotation</DialogTitle>
          <DialogDescription>
            {quotationId && `Rejecting ${quotationId}`}
            <br />
            Please provide a reason for rejection (optional):
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reason">Rejection Reason</Label>
            <Textarea
              id="reason"
              placeholder="Enter reason for rejection (optional)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={handleClose}
            className="border-[#968f7d] text-[#968f7d] hover:bg-[#968f7d]/10"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            className="bg-[#968f7d] text-white hover:bg-[#968f7d]/90"
          >
            Reject Quotation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

