import { useEffect, useState } from 'react';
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
import { canEdit, canApproveReject } from '@/lib/permissions';
import { ArrowLeft, Save, CheckCircle, XCircle, Edit } from 'lucide-react';
import { CommentSection } from '@/components/CommentSection';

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

  useEffect(() => {
    if (quotation) {
      setEditedClient(quotation.client);
      setEditedAmount(quotation.amount.toString());
      setEditedDescription(quotation.description || '');
    }
  }, [quotation]);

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
  };

  const handleCancel = () => {
    setEditedClient(quotation.client);
    setEditedAmount(quotation.amount.toString());
    setEditedDescription(quotation.description || '');
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/quotations')}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Quotations
        </Button>

        <Card className="mb-6">
          <CardHeader>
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
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" size="sm" onClick={handleCancel}>
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleSave}>
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                    </>
                  )
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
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

            {canApproveReject(user?.role!) && quotation.status === 'Pending' && (
              <div className="flex gap-3 pt-4 border-t">
                <Button
                  className="flex-1 bg-success hover:bg-success/90"
                  onClick={() => updateQuotationStatus(quotation.id, 'Approved')}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve Quotation
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => updateQuotationStatus(quotation.id, 'Rejected')}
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
    </div>
  );
};
