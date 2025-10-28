# Cinema Hall Booking Admin - Frontend

A modern Next.js admin panel for managing cinema hall ticket bookings with comprehensive features for areas, cinema halls, screens, movies, shows, discounts, and bookings.

## Features

### ✨ Core Functionality
- **Areas Management**: Create and manage geographical areas
- **Cinema Halls**: Manage cinema halls with default seat pricing
- **Screens/Halls**: Configure screens with custom seat layouts
- **Movies**: Manage movie catalog
- **Shows**: Schedule and manage movie shows
- **Bookings**: Handle ticket bookings with seat selection
- **Discounts**: Create and manage discount campaigns
- **Special Offers**: Promotional offers with flexible conditions

### 🎨 UI/UX Features
- Modern, responsive design with Tailwind CSS
- Dark sidebar navigation
- Modal-based forms for CRUD operations
- Toast notifications for user feedback
- Real-time form validation
- Mobile-friendly interface

### 🎯 Seat Layout Configuration
- Visual seat layout configuration
- Row-based seat type assignment
- Support for Regular, Premium, VIP, and Recliner seats
- Automatic seat generation based on layout
- Seat distribution summary

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Backend API running on `http://localhost:8000`

### Installation

1. **Navigate to frontend directory**:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Set up environment variables**:
Create a `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

4. **Run development server**:
```bash
npm run dev
```

5. **Open in browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
frontend/
├── app/                    # Next.js app directory
│   ├── areas/             # Areas management page
│   ├── cinema-halls/      # Cinema halls management
│   ├── screens/           # Screens/halls management
│   ├── movies/            # Movies management
│   ├── shows/             # Shows management
│   ├── bookings/          # Bookings management
│   ├── discounts/         # Discounts management
│   ├── special-offers/    # Special offers management
│   ├── layout.tsx         # Root layout with sidebar
│   ├── page.tsx           # Dashboard home page
│   └── globals.css        # Global styles
├── components/
│   ├── layout/
│   │   └── Sidebar.tsx    # Navigation sidebar
│   └── ui/                # Reusable UI components
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Modal.tsx
│       └── Card.tsx
├── types/
│   └── index.ts           # TypeScript type definitions
├── utils/
│   ├── api.ts             # API integration layer
│   └── cn.ts              # Utility functions
└── package.json
```

## Key Pages

### Dashboard (`/`)
- Overview of the system
- Quick access to all modules
- Statistics and recent activity

### Areas (`/areas`)
- List all geographical areas
- Create/Edit/Delete areas
- View cinema halls per area

### Cinema Halls (`/cinema-halls`)
- Manage cinema halls
- Set default seat pricing
- Configure contact information and facilities

### Screens (`/screens`)
- Configure screen layouts
- Set rows and columns
- Define seat type distribution
- Generate seats automatically

### Movies (`/movies`)
- Manage movie catalog
- Add movie details (genre, language, cast, etc.)
- Upload movie posters

### Shows (`/shows`)
- Schedule movie shows
- Set pricing and availability
- Link to screens and movies

### Bookings (`/bookings`)
- View all bookings
- Confirm or cancel bookings
- Seat selection interface

### Discounts (`/discounts`)
- Create percentage or fixed discounts
- Set validity periods
- Track usage limits

### Special Offers (`/special-offers`)
- Create promotional campaigns
- Set day-specific offers
- Define minimum ticket requirements

## API Integration

All API calls are centralized in `utils/api.ts`:

```typescript
import { areasAPI, cinemaHallsAPI, screensAPI } from '@/utils/api';

// Example usage
const areas = await areasAPI.getAll();
const hall = await cinemaHallsAPI.create(data);
const response = await screensAPI.generateSeats(screenId);
```

## Customization

### Styling
Modify `tailwind.config.ts` to customize colors and theme:
```typescript
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom colors
      },
    },
  },
}
```

### API URL
Change the API URL in `.env.local`:
```env
NEXT_PUBLIC_API_URL=https://your-api-url.com/api
```

## Building for Production

```bash
npm run build
npm start
```

## Features Roadmap

- [ ] Dashboard statistics with real data
- [ ] Advanced seat selection UI
- [ ] Booking calendar view
- [ ] Revenue analytics
- [ ] User authentication
- [ ] Role-based access control
- [ ] Export reports (PDF/Excel)
- [ ] Email notifications

## License

This project is for educational purposes.
