# HimGo - HRTC Bus Tracking System

A real-time bus tracking application for HRTC (Himachal Road Transport Corporation) buses, providing live locations, seat availability, and ETA information.

## 🚌 Features

### Core Functionality
- **Live Bus Tracking**: Real-time location updates using Leaflet maps
- **Seat Availability**: Check available seats before boarding
- **ETA Updates**: Real-time estimated arrival times
- **Route Information**: Complete bus route details
- **Status Tracking**: Monitor bus status (running, delayed, cancelled, etc.)

### User Management
- **Passenger Accounts**: Track buses and check seat availability
- **Driver Accounts**: Update bus location and status
- **Role-based Access**: Different interfaces for passengers and drivers

### Technical Features
- **Real-time Updates**: Socket.io integration for live data
- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Interactive Maps**: Leaflet.js integration with custom markers
- **Modern UI/UX**: Clean, minimal design with dark green theme

## 📁 Project Structure

```
New folder (5)/
├── index.html                 # Landing page (untouched)
├── pages/                     # New application pages
│   ├── tracker.html          # Live bus tracker with map
│   ├── login.html            # User authentication
│   └── register.html         # User registration
├── assets/                   # Static assets
│   ├── js/                  # JavaScript files
│   │   ├── tracker.js       # Map and tracking functionality
│   │   └── auth.js          # Authentication handling
│   └── [existing assets]    # Original project assets
└── README.md                 # This file
```

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic markup
- **TailwindCSS**: Utility-first CSS framework
- **JavaScript (ES6+)**: Modern JavaScript with classes and async/await
- **Leaflet.js**: Interactive maps library
- **Socket.io**: Real-time communication

### Backend Integration
- **REST API**: `/api/auth/login`, `/api/auth/signup`
- **Real-time API**: `/api/bus-data` endpoint
- **Socket.io**: Live bus location updates

## 🚀 Getting Started

### Prerequisites
- Modern web browser with JavaScript enabled
- Backend server running on `http://localhost:3000` (for full functionality)

### Installation
1. Clone or download the project files
2. Open `index.html` in your web browser
3. Navigate to the tracker page to see the live map
4. Use login/register pages for user authentication

### Development Setup
1. Ensure all files are in the correct directory structure
2. The application will work with mock data if backend is unavailable
3. For full functionality, configure the backend server endpoints

## 📱 Pages Overview

### 1. Landing Page (`index.html`)
- **Status**: Untouched (as per requirements)
- **Features**: Navigation links to new pages
- **Design**: Original Mobirise design preserved

### 2. Live Tracker (`pages/tracker.html`)
- **Map**: Leaflet.js integration centered on Shimla, HP
- **Sidebar**: Real-time bus list with search functionality
- **Markers**: Custom bus markers with status colors
- **Real-time**: Socket.io integration for live updates

### 3. Login (`pages/login.html`)
- **Form**: Email, password, role selection
- **Validation**: Client-side form validation
- **API**: Calls `/api/auth/login` endpoint
- **Features**: Remember me, role-based redirects

### 4. Registration (`pages/register.html`)
- **Form**: Full name, email, password, role selection
- **Validation**: Comprehensive form validation
- **API**: Calls `/api/auth/signup` endpoint
- **Features**: Terms acceptance, password confirmation

## 🔧 Configuration

### Backend API Endpoints
```javascript
// Authentication
POST /api/auth/login     // User login
POST /api/auth/signup    // User registration

// Bus Data
GET  /api/bus-data       // Initial bus data
WS   Socket.io           // Real-time updates
```

### Socket.io Events
```javascript
// Client listens for:
'socket.on('bus-update', data)'    // Individual bus updates
'socket.on('bus-list', buses)'     // Complete bus list

// Server should emit:
'socket.emit('bus-update', busData)'  // When bus location changes
'socket.emit('bus-list', buses)'      // Initial bus data
```

### Map Configuration
```javascript
// Default center (Shimla, Himachal Pradesh)
defaultCenter: [31.1048, 77.1734]
defaultZoom: 12

// Map tiles: OpenStreetMap
// Custom controls: Location centering
```

## 🎨 Design System

### Color Palette
- **Primary**: `#004d40` (Dark Green)
- **Secondary**: `#00695c` (Light Green)
- **Background**: `#ffffff` (White)
- **Accents**: Various status colors for bus states

### Typography
- **Fonts**: System fonts with TailwindCSS defaults
- **Sizes**: Responsive text sizing
- **Hierarchy**: Clear visual hierarchy for information

### Components
- **Buttons**: Consistent button styling with hover effects
- **Forms**: Clean, accessible form design
- **Cards**: Bus information cards with hover states
- **Modals**: Bus detail modals with smooth animations

## 📊 Bus Data Structure

```javascript
{
  id: "HRTC001",           // Unique bus identifier
  latitude: 31.1048,       // GPS latitude
  longitude: 77.1734,      // GPS longitude
  route: "Shimla-Delhi",   // Bus route
  seats: 15,               // Available seats
  eta: "10:30 AM",         // Estimated arrival time
  status: "running",       // Bus status
  driver: "Rajesh Kumar",  // Driver name (optional)
  lastUpdate: "2025-08-19T10:15:00Z" // Last update timestamp
}
```

### Bus Status Types
- `running` - Bus is on route
- `delayed` - Bus is running late
- `cancelled` - Trip cancelled
- `arrived` - Bus has reached destination
- `scheduled` - Bus is scheduled but not started

## 🔒 Security Features

### Authentication
- **Password Validation**: Minimum 8 characters
- **Email Validation**: Proper email format checking
- **Role-based Access**: Passenger vs Driver permissions
- **Session Management**: Local storage and session storage

### Data Protection
- **Input Sanitization**: Form data validation
- **XSS Prevention**: Safe HTML rendering
- **CSRF Protection**: Form token validation (backend)

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 640px (sm)
- **Tablet**: 640px - 1024px (md, lg)
- **Desktop**: > 1024px (xl, 2xl)

### Mobile Features
- Touch-friendly map controls
- Swipeable sidebar
- Responsive form layouts
- Optimized button sizes

## 🧪 Testing

### Browser Compatibility
- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

### Testing Checklist
- [ ] Map loads correctly
- [ ] Bus markers display properly
- [ ] Real-time updates work
- [ ] Forms validate correctly
- [ ] Responsive design works
- [ ] Navigation links function

## 🚀 Deployment

### Production Considerations
1. **HTTPS**: Enable SSL for production
2. **CDN**: Use CDN for external libraries
3. **Compression**: Enable GZIP compression
4. **Caching**: Implement proper caching headers
5. **Monitoring**: Add error tracking and analytics

### Environment Variables
```javascript
// Production API endpoints
const API_BASE_URL = process.env.API_BASE_URL || 'https://api.himgo.com';
const SOCKET_URL = process.env.SOCKET_URL || 'https://socket.himgo.com';
```

## 🤝 Contributing

### Development Guidelines
1. **Code Style**: Follow existing code patterns
2. **Comments**: Add JSDoc comments for functions
3. **Error Handling**: Implement proper error handling
4. **Testing**: Test on multiple devices and browsers

### File Naming Conventions
- **HTML**: kebab-case (e.g., `bus-tracker.html`)
- **JavaScript**: camelCase (e.g., `busTracker.js`)
- **CSS Classes**: kebab-case (e.g., `bus-marker`)

## 📄 License

This project is part of the HimGo HRTC bus tracking system. All rights reserved.

## 📞 Support

For technical support or questions:
- **Email**: info@himgo.com
- **Phone**: +91 9876543210
- **Location**: Shimla ISBT, Shimla, Himachal Pradesh

---

**Note**: This application requires a backend server for full functionality. The frontend will work with mock data for demonstration purposes.
