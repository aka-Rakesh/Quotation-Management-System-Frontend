import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuotationsStore } from '@/store/quotationsStore';
import { useAuthStore } from '@/store/authStore';
import { Header } from '@/components/Header';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { RejectionReasonDialog } from '@/components/RejectionReasonDialog';
import { canApproveReject } from '@/lib/permissions';
import { Status } from '@/lib/types';
import { Search, FileText, CheckCircle, XCircle, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';

const ITEMS_PER_PAGE = 10;

export const QuotationsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { quotations, loading, fetchQuotations, updateQuotationStatus } = useQuotationsStore();
  const { user } = useAuthStore();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 300);
  const statusFilter = (searchParams.get('status') || 'all') as Status | 'all';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  
  // Rejection dialog state
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [pendingRejection, setPendingRejection] = useState<{ id: string } | null>(null);

  // Scroll position restoration
  const listRef = useRef<HTMLDivElement>(null);
  const SCROLL_POSITION_KEY = 'quotations_list_scroll_position';

  // Restore scroll position from sessionStorage
  useEffect(() => {
    const savedScroll = sessionStorage.getItem(SCROLL_POSITION_KEY);
    if (savedScroll) {
      const scrollPos = parseInt(savedScroll, 10);
      // Use setTimeout to ensure DOM is ready
      setTimeout(() => {
        window.scrollTo({ top: scrollPos, behavior: 'instant' });
        sessionStorage.removeItem(SCROLL_POSITION_KEY);
      }, 0);
    }
  }, []);

  useEffect(() => {
    fetchQuotations();
  }, [fetchQuotations]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (currentPage > 1) params.set('page', currentPage.toString());
    setSearchParams(params);
  }, [debouncedSearch, statusFilter, currentPage, setSearchParams]);

  const filteredQuotations = useMemo(() => {
    return quotations.filter(q => {
      const matchesSearch = !debouncedSearch || 
        q.client.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        q.id.toLowerCase().includes(debouncedSearch.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [quotations, debouncedSearch, statusFilter]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredQuotations.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedQuotations = filteredQuotations.slice(startIndex, endIndex);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Focus search with /
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        // Don't trigger if typing in an input/textarea
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Approve shortcut handler (separate effect to avoid dependency issues)
  useEffect(() => {
    const handleApproveShortcut = (e: KeyboardEvent) => {
      if (e.key === 'a' && !e.ctrlKey && !e.metaKey && !e.altKey && canApproveReject(user?.role!)) {
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
          const firstPending = paginatedQuotations.find(q => q.status === 'Pending');
          if (firstPending) {
            e.preventDefault();
            updateQuotationStatus(firstPending.id, 'Approved');
          }
        }
      }
    };

    window.addEventListener('keydown', handleApproveShortcut);
    return () => window.removeEventListener('keydown', handleApproveShortcut);
  }, [user, paginatedQuotations, updateQuotationStatus]);

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    if (page === 1) {
      params.delete('page');
    } else {
      params.set('page', page.toString());
    }
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = (id: string, status: Status) => {
    if (status === 'Rejected') {
      setPendingRejection({ id });
      setRejectionDialogOpen(true);
    } else {
      updateQuotationStatus(id, status);
    }
  };

  const handleRejectionConfirm = (reason: string) => {
    if (pendingRejection) {
      updateQuotationStatus(
        pendingRejection.id,
        'Rejected',
        reason,
        user?.name,
        user?.role
      );
      setPendingRejection(null);
    }
  };

  const handleQuotationClick = (id: string) => {
    // Save scroll position to sessionStorage before navigating
    sessionStorage.setItem(SCROLL_POSITION_KEY, window.scrollY.toString());
    navigate(`/quotations/${id}`);
  };

  const handleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === 'all') {
      params.delete('status');
    } else {
      params.set('status', value);
    }
    setSearchParams(params);
  };

  if (loading && quotations.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading quotations...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2 text-[#2e4928]">Quotations</h2>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-[#f4f2ed] rounded-lg p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#968f7d]" />
              <Input
                ref={searchInputRef}
                placeholder="Search activity"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-white border-[#f4f2ed]"
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="bg-[#968f7d] text-white hover:bg-[#968f7d]/90 border-[#968f7d]"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleFilterChange('all')}
                  className={statusFilter === 'all' ? 'bg-[#f4f2ed]' : ''}
                >
                  All
                  {statusFilter === 'all' && <span className="ml-auto text-xs text-[#2e4928]">✓</span>}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleFilterChange('Pending')}
                  className={statusFilter === 'Pending' ? 'bg-[#f4f2ed]' : ''}
                >
                  Pending
                  {statusFilter === 'Pending' && <span className="ml-auto text-xs text-[#2e4928]">✓</span>}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleFilterChange('Approved')}
                  className={statusFilter === 'Approved' ? 'bg-[#f4f2ed]' : ''}
                >
                  Approved
                  {statusFilter === 'Approved' && <span className="ml-auto text-xs text-[#2e4928]">✓</span>}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleFilterChange('Rejected')}
                  className={statusFilter === 'Rejected' ? 'bg-[#f4f2ed]' : ''}
                >
                  Rejected
                  {statusFilter === 'Rejected' && <span className="ml-auto text-xs text-[#2e4928]">✓</span>}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {filteredQuotations.length === 0 ? (
          <Card className="p-12 text-center bg-[#f4f2ed]">
            <FileText className="h-12 w-12 mx-auto mb-4 text-[#968f7d]" />
            <h3 className="text-lg font-semibold mb-2 text-[#2e4928]">No quotations found</h3>
            <p className="text-[#6e7f68]">
              {debouncedSearch || statusFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Quotations will appear here once created'}
            </p>
          </Card>
        ) : (
          <>
            {/* Table Section */}
            <div ref={listRef} className="bg-[#f4f2ed] rounded-lg p-4">
              <Table>
                <TableHeader>
                  <TableRow className="border-none hover:bg-transparent">
                    <TableHead className="text-[#2e4928] font-semibold">Description</TableHead>
                    <TableHead className="text-[#2e4928] font-semibold">
                      Status
                    </TableHead>
                    {canApproveReject(user?.role!) && (
                      <TableHead className="text-[#2e4928] font-semibold">Actions</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedQuotations.map((quotation) => (
                    <TableRow
                      key={quotation.id}
                      className="bg-white border border-[#968f7d]/20 hover:bg-white/80 cursor-pointer"
                      onClick={() => handleQuotationClick(quotation.id)}
                    >
                      <TableCell className="py-4 bg-white">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#f4f2ed] text-[#2e4928]">
                            Quote
                          </span>
                          <span className="text-[#2e4928]">
                            {quotation.client} ({quotation.id}) — ${quotation.amount.toLocaleString()} • Updated {quotation.last_updated}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="bg-white">
                        <StatusBadge status={quotation.status} />
                      </TableCell>
                      {canApproveReject(user?.role!) && (
                        <TableCell className="bg-white">
                          {quotation.status === 'Pending' ? (
                            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                              <Button
                                size="sm"
                                className="bg-[#2e4928] text-white hover:bg-[#2e4928]/90 h-7 text-xs"
                                onClick={() => handleStatusChange(quotation.id, 'Approved')}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                className="bg-[#968f7d] text-white hover:bg-[#968f7d]/90 h-7 text-xs"
                                onClick={() => handleStatusChange(quotation.id, 'Rejected')}
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-[#6e7f68] text-sm">-</span>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="mt-4 bg-[#f4f2ed] rounded-lg p-4 flex items-center justify-between">
              <div className="text-sm text-[#6e7f68]">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredQuotations.length)} of {filteredQuotations.length} quotation(s)
              </div>
              
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                    className="bg-[#968f7d] text-white border-[#968f7d] hover:bg-[#968f7d]/90 h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <ChevronLeft className="h-4 w-4 -ml-2" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="bg-[#968f7d] text-white border-[#968f7d] hover:bg-[#968f7d]/90 h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <Button
                            key={page}
                            variant={page === currentPage ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handlePageChange(page)}
                            className={page === currentPage 
                              ? 'bg-[#968f7d] text-white border-[#968f7d] hover:bg-[#968f7d]/90 min-w-[40px] h-8' 
                              : 'bg-white text-[#2e4928] border-[#968f7d] hover:bg-[#f4f2ed] min-w-[40px] h-8'}
                          >
                            {page}
                          </Button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={page} className="px-2 text-[#6e7f68]">...</span>;
                      }
                      return null;
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="bg-[#968f7d] text-white border-[#968f7d] hover:bg-[#968f7d]/90 h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                    className="bg-[#968f7d] text-white border-[#968f7d] hover:bg-[#968f7d]/90 h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                    <ChevronRight className="h-4 w-4 -ml-2" />
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <RejectionReasonDialog
        open={rejectionDialogOpen}
        onClose={() => {
          setRejectionDialogOpen(false);
          setPendingRejection(null);
        }}
        onConfirm={handleRejectionConfirm}
        quotationId={pendingRejection?.id}
      />
    </div>
  );
};
