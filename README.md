# Road Maintenance Frontend

Customer review interface for road maintenance work orders.

## Features

- 🔍 **Token-based Review Access**: Enter JTI tokens to access specific reviews
- 📋 **Comprehensive Review Display**: Shows review status, work item details, and geometry
- 🎯 **Interactive Actions**: Accept work or request changes with comments
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🎨 **Modern UI**: Clean Tailwind CSS styling

## Quick Start

```bash
# Start the development server
docker compose up -d

# View the application
open http://localhost:3000
```

## API Integration

The frontend connects to the Django backend API:

- **Backend API**: `http://localhost:8000/api/`
- **Review Endpoint**: `/public/review/item/{jti}/`
- **Methods**: GET (fetch review), POST (submit decision)

## Test Token

Use this sample token for testing:
```
pAJyL-fIRAWZjc64N86zrUCA-6W0OVxGmMUIngye5Pg
```

## Development

The application is built with:
- **Next.js 15** with TypeScript
- **Tailwind CSS** for styling  
- **React Hooks** for state management
- **Docker** for containerization

### Environment Variables

- `NEXT_PUBLIC_API_BASE_URL`: Backend API URL (default: http://backend-django-1:8000)

## Usage

1. Enter a valid JTI token in the input field
2. Click "Učitaj" to fetch review data
3. Review the work item details and geometry
4. Select an action (Accept or Request Changes)
5. Add comments if requesting changes
6. Submit your decision

The interface supports Croatian localization and handles all API errors gracefully.
