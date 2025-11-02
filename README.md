# Quotation Management System

A professional, role-aware quotation management frontend built with React, TypeScript, and Tailwind CSS. Features a clean tabular interface with an elegant color scheme inspired by the original Pactle dashboard.

## Features

### Authentication & Authorization
- **Mock Authentication**: Email/password auth with localStorage persistence
- **Role-Based Access**: Three roles with distinct permissions:
  - **Manager**: Full access - approve/reject, edit, comment, reply
  - **Sales Rep**: View and comment on quotations
  - **Viewer**: Read-only access
- **Role Switching**: Live role switcher in the UI for testing different permission levels
- **Forgot Password**: Mock password reset flow

### Quotations Management
- **List View (Tabular Format)**: 
  - Clean table layout with single-line description format
  - Real-time search with 300ms debounce (Press `/` to focus search)
  - Filter by status (All, Pending, Approved, Rejected)
  - Pagination: 10 items per page with navigation controls
  - URL-driven state (filters/search/page persist in query params)
  - Optimistic status updates with rollback on error
  - Scroll position restoration when returning from detail view
  - Keyboard shortcuts: `/` to focus search, `a` to approve (manager only)
  - 25+ mock quotations with diverse data
- **Detail View**:
  - View quotation details with client, amount, description
  - **Line Items Table**: Detailed breakdown with:
    - Serial number, Item name, SKU, Quantity, Unit, Rate, Amount
    - Automatic totals: Subtotal, GST (18%), Freight, Grand Total
    - Indian Rupee (₹) currency formatting
  - Inline editing for managers (Pending quotations only)
  - **Auto-status Change**: Approved quotations automatically change to Pending when edited
  - Status actions (Approve/Reject) for managers
  - **Rejection Reason Dialog**: Optional reason field when rejecting quotations
  - Unsaved changes guard with browser warning and navigation blocking

### Comments & Replies
- **Threaded Comments**: Up to 2 levels of nesting
- **Role-Based Visibility**: Replies only visible to users with same role
- **Lazy Loading**: Replies collapsed by default with "View replies (n)" toggle
- **Optimistic Updates**: Instant UI feedback with rollback on error
- **Real-time Timestamps**: Human-readable time formatting
- **White Background Design**: Clean white comment boxes with subtle borders
- **Auto-comment on Rejection**: Rejection reasons are automatically saved as comments

### Design & User Experience
- **Color Scheme** (inspired by the original Pactle dashboard):
  - Background: `#ffffff` (White)
  - Primary/Approved: `#2e4928` (Dark Green)
  - Pending: `#6e7f68` (Muted Green-Gray)
  - Rejected: `#969056` (Yellowish-Gray)
  - Enclosure/Cards: `#f4f2ed` (Light Beige)
  - Buttons/Tags: `#968f7d` (Gray-Brown)
- **Tabular Interface**: Clean table-based layout with borders and white row backgrounds
- **Visual Consistency**: Consistent color palette throughout all components
- **Accessibility**: Keyboard shortcuts and proper focus management

### Technical Highlights
- **State Management**: Zustand for lightweight, performant state
- **Mock API**: Artificial 1s delay to simulate real network conditions
- **Optimistic UI**: All mutations update UI immediately with proper rollback
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Comprehensive TypeScript types throughout
- **Clean Architecture**: Feature-based folder structure with clear separation
- **Scroll Position Management**: SessionStorage-based scroll restoration
- **URL State Persistence**: Search, filters, and pagination in query parameters

## State Management Choice

**Zustand** was chosen over Redux Toolkit for:
- Simpler API with less boilerplate
- Built-in persistence middleware
- Better TypeScript inference
- Lightweight bundle size (~1kb vs ~10kb)
- Perfect fit for medium-complexity state needs

## Pagination Implementation

**Implemented pagination** (10 items per page) because:
- Expanded mock dataset now has 25+ quotations
- Demonstrates proper pagination controls with page numbers, navigation buttons
- URL-driven pagination state for shareable links
- Smooth scrolling to top on page change
- Shows item count (e.g., "Showing 1-10 of 25 quotations")

## Product Sense Extras

1. **Keyboard Shortcuts**: 
   - `/` to quickly focus search input
   - `a` to approve first pending quotation (manager only)
   - Prevents activation when typing in input fields

2. **URL-Driven State**: 
   - Search, filters, and pagination reflected in URL query params
   - Shareable links preserve complete filter state
   - Browser back/forward works as expected

3. **Optimistic Updates**:
   - Instant feedback on all actions
   - Automatic rollback with toast notifications on errors
   - "Saving..." states for user confidence

4. **Scroll Position Restoration**:
   - Maintains scroll position when navigating back from detail view
   - Uses sessionStorage for seamless user experience

5. **Unsaved Changes Guard**:
   - Browser warning when closing tab with unsaved edits
   - Confirmation dialog for internal navigation
   - Prevents accidental data loss

6. **Rejection Reason Dialog**:
   - Optional reason field when rejecting quotations
   - Reasons automatically saved as comments
   - Improves audit trail and communication

7. **Auto-Status Management**:
   - Approved quotations automatically change to Pending when edited
   - Ensures re-approval workflow for modified quotations

8. **Empty States**: 
   - Contextual empty states based on filters/search
   - Helpful guidance on what to do next
   - Visual icons for better UX

9. **Error Handling**:
   - Graceful error messages
   - Automatic retry mechanisms
   - Clear user feedback via toasts

## Folder Structure

```
src/
  components/
    ui/              # Shadcn components
    CommentItem.tsx
    CommentSection.tsx
    Header.tsx
    RoleSwitcher.tsx
    StatusBadge.tsx
    UserAvatar.tsx
  hooks/
    useDebounce.ts
    use-mobile.tsx
    use-toast.ts
  lib/
    mockApi.ts       # Mock API with delays
    permissions.ts   # Permission helpers
    types.ts         # TypeScript types
    utils.ts
  pages/
    QuotationDetail.tsx
    QuotationsList.tsx
    SignIn.tsx
    SignUp.tsx
    NotFound.tsx
  store/
    authStore.ts     # Zustand auth state
    quotationsStore.ts # Zustand quotations state
  App.tsx
  index.css
  main.tsx
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Test Accounts

On first run, sign up with any email/password. Default role is "viewer" but you can switch roles using the role switcher in the header.

## Architecture Decisions

### Permission System
- Pure functions in `lib/permissions.ts` for testability
- Centralized permission logic used throughout UI
- Easy to extend with new roles/permissions

### Mock API
- Simulates real network with 1s delays
- In-memory data store with proper CRUD operations
- Returns promises for async/await patterns
- Easy to swap with real API later

### Optimistic Updates
- Updates UI immediately for better UX
- Stores previous state for rollback
- Shows toasts on success/failure
- Maintains data consistency

## Future Enhancements

- [ ] Unit tests for permission helpers and stores
- [ ] E2E tests with Playwright
- [ ] Dark mode support
- [ ] Export quotations to PDF
- [ ] Conflict resolution UI for concurrent edits
- [ ] Offline-first with service workers
- [ ] Real-time updates with WebSockets
- [ ] Bulk approve/reject actions
- [ ] Advanced filtering and sorting options

## Credits

Built with modern web technologies:
- React 18 + TypeScript
- Zustand for state management
- Tailwind CSS for styling
- Shadcn/ui for components
- Vite for build tooling
