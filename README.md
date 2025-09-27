# Event Management System - Frontend

A modern, responsive Event Management System built with Next.js 14+, Shadcn UI, and TypeScript. This frontend application connects seamlessly to a Laravel backend API for complete event and attendee management.

## Features

### 🎯 Core Functionality
- **Event Management**: Create, read, update, and delete events
- **Attendee Registration**: Simple registration process with validation
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Real-time Updates**: Immediate feedback with loading and error states
- **Timezone Support**: Automatic conversion to user's local timezone

### 🚀 Technical Features
- **Next.js 14+** with App Router
- **Shadcn UI** components for consistent design
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Axios** for API communication
- **Date-fns** for date formatting
- **Pagination** for large datasets
- **Form Validation** with error handling

## Pages

### 1. Event List Page (`/`)
- Displays all events in a paginated grid layout
- Shows event title, location, start/end times (in local timezone), and capacity
- Quick action buttons: View details, Edit, Delete
- Create new event button in header
- Loading and error states

### 2. Event Detail Page (`/events/[id]`)
- Complete event information with formatted dates/times
- Paginated list of registered attendees
- Quick actions: Edit event, Register new attendee
- Attendee count vs capacity display
- Responsive layout for all screen sizes

### 3. Event Creation Page (`/events/create`)
- Comprehensive form for creating new events
- Fields: title, description, location, start/end times, capacity
- Real-time form validation with error messages
- Datetime-local inputs with timezone handling
- Cancel and create action buttons

### 4. Event Edit Page (`/events/[id]/edit`)
- Pre-populated form with existing event data
- Same validation and features as creation page
- Updates event and redirects to detail page
- Maintains data integrity during editing

### 5. Attendee Registration Page (`/events/[id]/register`)
- Event details display for context
- Simple registration form (name and email)
- Handles duplicate email validation
- Capacity checking and error handling
- Success confirmation with next steps

## API Integration

The frontend connects to a Laravel backend API running at:
```
http://localhost/event-management/public/api
```

### API Endpoints Used:
- `GET /events?timezone=USER_TIMEZONE&page=1` - Fetch paginated events
- `GET /events/{id}` - Fetch single event details
- `POST /events` - Create new event
- `PUT /events/{id}` - Update existing event
- `DELETE /events/{id}` - Delete event
- `GET /events/{id}/attendees?page=1` - Fetch event attendees
- `POST /events/{id}/attendees` - Register new attendee

## Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Laravel backend API running on `http://localhost/event-management/public/api`

### 1. Clone and Install Dependencies
```bash
cd event-management-frontend
npm install
```

### 2. Environment Configuration
The API URL is configured in `/src/services/api.ts`. Update if your Laravel backend runs on a different URL:

```typescript
const API_BASE_URL = 'http://localhost/event-management/public/api';
```

### 3. Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 4. Production Build
```bash
npm run build
npm run start
```

## Project Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── events/
│   │   ├── create/              # Event creation page
│   │   └── [id]/
│   │       ├── page.tsx         # Event detail page
│   │       ├── edit/            # Event edit page
│   │       └── register/        # Attendee registration
│   ├── globals.css              # Global styles with Tailwind
│   ├── layout.tsx               # Root layout with navigation
│   └── page.tsx                 # Home page (event list)
├── components/
│   ├── ui/                      # Shadcn UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── textarea.tsx
│   │   └── alert-dialog.tsx
│   ├── ErrorMessage.tsx         # Reusable error component
│   ├── LoadingSpinner.tsx       # Loading state component
│   └── Pagination.tsx           # Pagination component
├── services/
│   └── api.ts                   # API service layer
├── utils/
│   └── dateUtils.ts             # Date formatting utilities
└── lib/
    └── utils.ts                 # Utility functions
```

## Key Features Explained

### Timezone Handling
- All event times are stored in UTC on the backend
- Frontend automatically converts to user's local timezone for display
- Datetime inputs handle local-to-UTC conversion seamlessly
- Uses `Intl.DateTimeFormat().resolvedOptions().timeZone` for detection

### Error Handling
- Comprehensive error states for all API calls
- Field-level validation errors from backend
- Network error handling with retry options
- User-friendly error messages throughout the application

### Loading States
- Loading spinners for all async operations
- Skeleton states for better UX
- Disabled states during form submissions
- Progressive loading for paginated content

### Form Validation
- Client-side validation for immediate feedback
- Server-side validation error display
- Real-time error clearing as user types
- Accessibility-friendly form design

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Flexible grid layouts that adapt to screen size
- Touch-friendly interface elements
- Optimized for both desktop and mobile workflows

## Customization

### Styling
The application uses Tailwind CSS with Shadcn UI design system. Colors and components can be customized in:
- `tailwind.config.ts` - Tailwind configuration
- `src/app/globals.css` - CSS custom properties for theme colors

### API Configuration
Update the API base URL in `/src/services/api.ts` to match your backend configuration.

### Adding New Features
The modular architecture makes it easy to extend:
1. Add new API functions in `/src/services/api.ts`
2. Create new pages in the `/src/app` directory
3. Add reusable components in `/src/components`
4. Extend utilities in `/src/utils`

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Follow the existing code style and patterns
2. Add TypeScript types for all new features
3. Include error handling and loading states
4. Test responsive behavior on different screen sizes
5. Update this README for significant changes

## License

This project is part of the Event Management System and follows the same license terms.
