# Quotation Management System

A professional, role-aware quotation management frontend built with React, TypeScript, and Tailwind CSS.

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
- **List View**: 
  - Real-time search with 300ms debounce
  - Filter by status (All, Pending, Approved, Rejected)
  - URL-driven state (filters/search persist in query params)
  - Optimistic status updates with rollback on error
- **Detail View**:
  - View quotation details with client, amount, description
  - Inline editing for managers (Pending quotations only)
  - Status actions (Approve/Reject) for managers
  - Unsaved changes guard

### Comments & Replies
- **Threaded Comments**: Up to 2 levels of nesting
- **Role-Based Visibility**: Replies only visible to users with same role
- **Lazy Loading**: Replies collapsed by default with "View replies (n)" toggle
- **Optimistic Updates**: Instant UI feedback with rollback on error
- **Real-time Timestamps**: Human-readable time formatting

### Technical Highlights
- **State Management**: Zustand for lightweight, performant state
- **Mock API**: Artificial 1s delay to simulate real network conditions
- **Optimistic UI**: All mutations update UI immediately with proper rollback
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Comprehensive TypeScript types throughout
- **Clean Architecture**: Feature-based folder structure with clear separation

## State Management Choice

**Zustand** was chosen over Redux Toolkit for:
- Simpler API with less boilerplate
- Built-in persistence middleware
- Better TypeScript inference
- Lightweight bundle size (~1kb vs ~10kb)
- Perfect fit for medium-complexity state needs

## Pagination Choice

**Chose not to implement pagination/infinite scroll** because:
- Mock dataset is small (5 items)
- Search and filters reduce visible items effectively
- Adding pagination would be trivial but doesn't demonstrate value with current data
- Focus was on more complex features (optimistic updates, role visibility)

In production, I would implement **cursor-based pagination** for better performance with large datasets.

## Product Sense Extras

1. **First-Run Experience**: 
   - Clean sign-in/sign-up flow with friendly onboarding
   - Role switcher prominently displayed for easy testing
   
2. **URL-Driven State**: 
   - Search and filters reflected in URL query params
   - Shareable links preserve filter state
   - Browser back/forward works as expected

3. **Optimistic Updates**:
   - Instant feedback on all actions
   - Automatic rollback with toast notifications on errors
   - "Saving..." states for user confidence

4. **Empty States**: 
   - Contextual empty states based on filters/search
   - Helpful guidance on what to do next
   - Visual icons for better UX

5. **Keyboard Accessibility**:
   - Full keyboard navigation support
   - Proper focus management
   - ARIA labels on interactive elements

6. **Error Handling**:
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
- [ ] Keyboard shortcuts (/ for search, a for approve)
- [ ] Conflict resolution UI for concurrent edits
- [ ] Offline-first with service workers
- [ ] Real-time updates with WebSockets

## Credits

Built with modern web technologies:
- React 18 + TypeScript
- Zustand for state management
- Tailwind CSS for styling
- Shadcn/ui for components
- Vite for build tooling
