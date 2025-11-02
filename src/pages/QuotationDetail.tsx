import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuotationsStore } from '@/store/quotationsStore';
import { useAuthStore } from '@/store/authStore';
import { Header } from '@/components/Header';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { RejectionReasonDialog } from '@/components/RejectionReasonDialog';
import { canEdit, canApproveReject } from '@/lib/permissions';
import { ArrowLeft, Save, CheckCircle, XCircle, Edit } from 'lucide-react';
import { CommentSection } from '@/components/CommentSection';
import { Status } from '@/lib/types';

export const QuotationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { quotations, updateQuotation, updateQuotationStatus } = useQuotationsStore();
  const { user } = useAuthStore();

  const quotation = quotations.find(q => q.id === id);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editedClient, setEditedClient] = useState('');
  const [editedAmount, setEditedAmount] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  
  // Unsaved changes guard
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const hasUnsavedChangesRef = useRef(false);

  // Rejection dialog state
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);

  useEffect(() => {
    if (quotation) {
      setEditedClient(quotation.client);
      setEditedAmount(quotation.amount.toString());
      setEditedDescription(quotation.description || '');
      hasUnsavedChangesRef.current = false;
    }
  }, [quotation]);

  // Track unsaved changes
  useEffect(() => {
    if (isEditing && quotation) {
      const hasChanges =
        editedClient !== quotation.client ||
        editedAmount !== quotation.amount.toString() ||
        editedDescription !== (quotation.description || '');
      hasUnsavedChangesRef.current = hasChanges;
    }
  }, [isEditing, editedClient, editedAmount, editedDescription, quotation]);

  // Unsaved changes guard - browser navigation
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChangesRef.current && isEditing) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isEditing]);

  if (!quotation) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <p>Quotation not found</p>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    updateQuotation(quotation.id, {
      client: editedClient,
      amount: parseFloat(editedAmount),
      description: editedDescription
    });
    setIsEditing(false);
    hasUnsavedChangesRef.current = false;
  };

  const handleCancel = () => {
    if (hasUnsavedChangesRef.current) {
      setShowUnsavedDialog(true);
    } else {
      resetEditing();
    }
  };

  const resetEditing = () => {
    setEditedClient(quotation!.client);
    setEditedAmount(quotation!.amount.toString());
    setEditedDescription(quotation!.description || '');
    setIsEditing(false);
    hasUnsavedChangesRef.current = false;
  };

  const handleNavigation = (path: string) => {
    if (hasUnsavedChangesRef.current && isEditing) {
      setPendingNavigation(path);
      setShowUnsavedDialog(true);
    } else {
      navigate(path);
    }
  };

  const handleConfirmNavigation = () => {
    if (pendingNavigation) {
      resetEditing();
      navigate(pendingNavigation);
      setPendingNavigation(null);
    }
    setShowUnsavedDialog(false);
  };

  const handleReject = () => {
    setRejectionDialogOpen(true);
  };

  const handleRejectionConfirm = (reason: string) => {
    if (quotation) {
      updateQuotationStatus(
        quotation.id,
        'Rejected',
        reason,
        user?.name,
        user?.role
      );
    }
    setRejectionDialogOpen(false);
  };

  const handleApprove = () => {
    if (quotation) {
      updateQuotationStatus(quotation.id, 'Approved');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleNavigation('/quotations')}
          className="mb-6 text-[#2e4928] hover:bg-[#f4f2ed]"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Quotations
        </Button>

        <Card className="mb-6 bg-[#f4f2ed] border-[#f4f2ed]">
          <CardHeader className="bg-white">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <CardTitle className="text-2xl">{quotation.id}</CardTitle>
                  <StatusBadge status={quotation.status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  Last updated {quotation.last_updated}
                </p>
              </div>

              <div className="flex gap-2">
                {canEdit(user?.role!) && quotation.status === 'Pending' && (
                  !isEditing ? (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setIsEditing(true)}
                      className="border-[#968f7d] text-[#968f7d] hover:bg-[#968f7d]/10"
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  ) : (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleCancel}
                        className="border-[#968f7d] text-[#968f7d] hover:bg-[#968f7d]/10"
                      >
                        Cancel
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={handleSave}
                        className="bg-[#968f7d] text-white hover:bg-[#968f7d]/90"
                      >
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                    </>
                  )
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Client Name</Label>
                {isEditing ? (
                  <Input
                    value={editedClient}
                    onChange={(e) => setEditedClient(e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="text-lg font-medium mt-1">{quotation.client}</p>
                )}
              </div>

              <div>
                <Label>Amount</Label>
                {isEditing ? (
                  <Input
                    type="number"
                    value={editedAmount}
                    onChange={(e) => setEditedAmount(e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="text-lg font-medium mt-1">
                    ${quotation.amount.toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label>Description</Label>
              {isEditing ? (
                <Textarea
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  className="mt-1"
                  rows={3}
                />
              ) : (
                <p className="mt-1 text-muted-foreground">
                  {quotation.description || 'No description provided'}
                </p>
              )}
            </div>

            {/* Line Items Table */}
            {quotation.lineItems && quotation.lineItems.length > 0 && (
              <div className="pt-4 border-t border-[#968f7d]/20">
                <Label className="text-lg font-semibold mb-4 block">Line Items</Label>
                <div className="border border-[#968f7d]/20 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-[#f4f2ed] border-none hover:bg-[#f4f2ed]">
                        <TableHead className="text-[#2e4928] font-semibold">Sr</TableHead>
                        <TableHead className="text-[#2e4928] font-semibold">Item</TableHead>
                        <TableHead className="text-[#2e4928] font-semibold">SKU</TableHead>
                        <TableHead className="text-[#2e4928] font-semibold">Qty</TableHead>
                        <TableHead className="text-[#2e4928] font-semibold">Unit</TableHead>
                        <TableHead className="text-[#2e4928] font-semibold">Rate</TableHead>
                        <TableHead className="text-[#2e4928] font-semibold">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quotation.lineItems.map((item) => (
                        <TableRow 
                          key={item.sr} 
                          className="bg-white border-b border-[#968f7d]/20 hover:bg-white/80"
                        >
                          <TableCell className="bg-white">{item.sr}</TableCell>
                          <TableCell className="bg-white">{item.item}</TableCell>
                          <TableCell className="bg-white">{item.sku}</TableCell>
                          <TableCell className="bg-white">{item.qty}</TableCell>
                          <TableCell className="bg-white">{item.unit}</TableCell>
                          <TableCell className="bg-white">₹{item.rate.toFixed(2)}</TableCell>
                          <TableCell className="bg-white">₹{item.amount.toLocaleString('en-IN')}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Totals Section */}
                <div className="mt-4 space-y-2 text-right">
                  <div className="flex justify-end gap-4">
                    <span className="text-[#6e7f68] min-w-[150px] text-right">Subtotal:</span>
                    <span className="text-[#2e4928] font-medium min-w-[120px] text-right">
                      ₹{quotation.subtotal?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || quotation.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {quotation.gst !== undefined && (
                    <div className="flex justify-end gap-4">
                      <span className="text-[#6e7f68] min-w-[150px] text-right">GST 18%:</span>
                      <span className="text-[#2e4928] font-medium min-w-[120px] text-right">
                        ₹{quotation.gst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  {quotation.freight !== undefined && (
                    <div className="flex justify-end gap-4">
                      <span className="text-[#6e7f68] min-w-[150px] text-right">Freight:</span>
                      <span className="text-[#2e4928] font-medium min-w-[120px] text-right">
                        ₹{quotation.freight.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-end gap-4 pt-2 border-t border-[#968f7d]/20">
                    <span className="text-[#2e4928] font-bold min-w-[150px] text-right">Grand Total:</span>
                    <span className="text-[#2e4928] font-bold text-lg min-w-[120px] text-right">
                      ₹{quotation.grandTotal?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || quotation.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {canApproveReject(user?.role!) && quotation.status === 'Pending' && (
              <div className="flex gap-3 pt-4 border-t border-[#968f7d]/20">
                <Button
                  className="flex-1 bg-[#2e4928] text-white hover:bg-[#2e4928]/90"
                  onClick={handleApprove}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve Quotation
                </Button>
                <Button
                  className="flex-1 bg-[#968f7d] text-white hover:bg-[#968f7d]/90"
                  onClick={handleReject}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject Quotation
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <CommentSection quotation={quotation} />
      </div>

      {/* Unsaved Changes Dialog */}
      <AlertDialog open={showUnsavedDialog} onOpenChange={setShowUnsavedDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes. Are you sure you want to leave? Your changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowUnsavedDialog(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmNavigation}>
              Leave Without Saving
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rejection Reason Dialog */}
      <RejectionReasonDialog
        open={rejectionDialogOpen}
        onClose={() => setRejectionDialogOpen(false)}
        onConfirm={handleRejectionConfirm}
        quotationId={quotation?.id}
      />
    </div>
  );
};
