# sanjeeva.AI - Modern Healthcare Platform

A completely redesigned, interactive healthcare management platform with dynamic role-based experiences, real-time features, AI-powered diagnostics, emergency services, and a modern UI/UX.

## 🎨 Design Philosophy

This platform features a **completely original design** that:
- **Adapts dynamically** to user roles (Patient, Doctor, Admin)
- **Supports light/dark modes** with smooth transitions
- **Emphasizes micro-interactions** for enhanced engagement
- **Prioritizes accessibility** and mobile-first responsiveness
- **Uses modern animations** powered by Framer Motion

## ✨ Key Features

### For Patients
- 📊 Interactive health dashboard with real-time metrics
- 🚨 **Emergency Services** - One-click emergency assistance with real-time tracking
- 🤖 **Enhanced AI Diagnostics** - Powered by Gemini AI with image analysis
- 📅 Smart appointment scheduling with specialist recommendations
- 🏥 **Nearby Hospitals** - Interactive map with real-time availability
- 💊 Pharmacy integration with shopping cart and delivery tracking
- 💬 **Real-time Messaging** - WebSocket-powered chat with typing indicators
- 📱 Mobile-responsive design

### For Doctors
- 👥 Comprehensive patient management
- 🔬 Advanced diagnostic tools
- 📹 HD video consultation platform
- 📈 Analytics and insights dashboard
- 📋 Digital prescription management
- 🔔 Smart notification system

### For Admins
- 📊 System-wide analytics dashboard
- 👤 User and role management
- 🏥 Hospital and facility management
- 📈 Platform performance metrics
- 🛡️ Security and compliance monitoring
- 💼 Revenue and billing analytics

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Modern web browser with JavaScript enabled
- Location services enabled (for emergency and hospital features)

### Installation

1. **Clone the repository**
```bash
cd "sanjeeva pro"
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Setup (Optional)**
```bash
# Create .env file for API keys (if using real services)
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_WEBSOCKET_URL=wss://your-websocket-server
# Note: No Google Maps API key needed - using OpenStreetMap!
```

4. **Start development server**
```bash
npm run dev
```

5. **Open in browser**
```
http://localhost:3000
```

### WebSocket Services (Mock)
The platform uses WebSocket connections for real-time features:
- **Emergency Service**: `wss://api.sanjeeva.ai/emergency`
- **Chat Service**: `wss://api.sanjeeva.ai/chat`
- **Consultation Service**: `wss://api.sanjeeva.ai/consultation`

## 🔑 Demo Accounts

Experience the platform with different user roles:

| Role | Email | Password |
|------|-------|----------|
| **Patient** | patient@sanjeeva.ai | password123 |
| **Doctor** | doctor@sanjeeva.ai | password123 |
| **Admin** | admin@sanjeeva.ai | password123 |

## 🆕 New Features (Latest Update)

### 🚨 Emergency Services
- **One-Click Emergency Button**: Prominent emergency button on patient dashboard
- **Real-time Status Updates**: WebSocket-powered updates on ambulance dispatch
- **Location-Based Routing**: Automatic detection of user location
- **Emergency Contacts**: Automatic notification to predefined contacts
- **Integration with Hospitals**: Direct connection to nearest emergency rooms
- **Priority Routing**: Urgent cases get immediate attention

### 🏥 Nearby Hospitals
- **Interactive Map View**: OpenStreetMap integration with Leaflet (no API key needed!)
- **Real-time Availability**: Bed count, wait times, and ER status
- **Distance Calculation**: Automatic distance and ETA calculation
- **Filter Options**: Search by specialty, emergency services, ratings
- **Direction Integration**: One-click navigation to selected hospital via OpenStreetMap
- **Hospital Details**: Comprehensive information including specialties and contact
- **Custom Map Markers**: Red cross markers for hospitals, blue dot for user location
- **Dark Mode Support**: Map adapts to theme with custom styling

### 🤖 Enhanced AI Diagnosis (Gemini AI)
- **Symptom Analysis**: Detailed symptom input with body part selection
- **Image Upload**: Support for medical images and photos
- **Multi-Condition Detection**: Shows multiple possible conditions with confidence scores
- **ICD-10 Codes**: Medical coding for conditions
- **Specialist Recommendations**: Direct booking from diagnosis results
- **Test Suggestions**: Recommended medical tests based on symptoms
- **Severity Assessment**: Pain level and duration tracking

### 💬 Real-time Messaging
- **WebSocket Communication**: Instant message delivery
- **Typing Indicators**: See when others are typing
- **Read Receipts**: Message status (sent, delivered, read)
- **File Sharing**: Share documents and images
- **Message Reactions**: Reply, edit, and delete messages
- **Group Chats**: Support for multi-party conversations
- **Voice Messages**: Record and send audio messages (UI ready)
- **Online Status**: Real-time online/offline status
- **Message Search**: Search through conversation history
- **Notification System**: Desktop and in-app notifications

### 🔐 Role-Based Access
- **Patient Access**: Emergency, hospitals, enhanced diagnosis, messaging
- **Doctor Access**: AI diagnosis tools, hospital directory, patient messaging
- **Admin Access**: Full platform oversight and management

## 🎨 Design System

### Color Themes
The platform uses a **dynamic color system** that adapts to light/dark modes:

- **Brand Colors**: Teal/Cyan theme for primary actions
- **Accent Colors**: Coral/Orange for highlights
- **Status Colors**: Success (Green), Warning (Yellow), Error (Red), Info (Blue)
- **Surface Colors**: Adaptive grays for backgrounds and cards

### Components
All components are built with interactivity in mind:

- **Buttons**: Ripple effects, loading states, multiple variants
- **Cards**: Glass morphism, hover animations, gradient effects
- **Forms**: Real-time validation, animated error states
- **Navigation**: Collapsible sidebar, role-based items, tooltips
- **Notifications**: Toast system with animations
- **Data Viz**: Interactive charts with smooth transitions

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   │   ├── Button.tsx    # Interactive button with ripple
│   │   ├── Card.tsx      # Animated card components
│   │   ├── Avatar.tsx    # Avatar with status indicators
│   │   ├── Badge.tsx     # Animated badges
│   │   └── Toast.tsx     # Notification system
│   └── layout/
│       └── Sidebar.tsx   # Dynamic navigation sidebar
│
├── contexts/
│   ├── AuthContext.tsx   # Authentication state
│   └── ThemeContext.tsx  # Theme management
│
├── hooks/
│   └── useToast.tsx      # Toast notification hook
│
├── lib/
│   └── utils.ts          # Utility functions
│
├── pages/
│   ├── auth/             # Authentication pages
│   ├── dashboards/       # Role-specific dashboards
│   └── Home.tsx          # Landing page
│
├── styles/
│   └── themes.css        # CSS theme variables
│
└── types/
    └── index.ts          # TypeScript definitions
```

## 🔧 Customization

### Changing Colors
Edit the CSS variables in `src/styles/themes.css`:

```css
:root {
  --brand: 20 184 166;      /* Teal */
  --accent: 251 146 60;      /* Coral */
  /* Add your custom colors */
}
```

### Adding New Features
1. Create components in `src/components/ui/`
2. Add pages in `src/pages/`
3. Update navigation in `src/components/layout/Sidebar.tsx`
4. Add routes in `src/App.tsx`

### Extending Animations
The platform uses Framer Motion. Add custom animations:

```tsx
const customVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};
```

## 📱 Responsive Design

The platform is fully responsive with breakpoints:
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## ♿ Accessibility

- **ARIA labels** on all interactive elements
- **Keyboard navigation** support
- **Focus indicators** for better navigation
- **Color contrast** meeting WCAG AA standards
- **Screen reader** friendly

## 🚀 Performance

- **Code splitting** for faster initial load
- **Lazy loading** of components
- **Optimized animations** with GPU acceleration
- **Efficient re-renders** with React optimization
- **Image optimization** with lazy loading

## 🛠️ Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Zustand** - State management
- **React Hook Form** - Form handling
- **Lucide React** - Icons
- **Recharts** - Data visualization

## 📦 Build for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

## 🔒 Security Features

- **JWT-based authentication** (mocked)
- **Role-based access control**
- **Secure form validation**
- **XSS protection**
- **CSRF protection** (ready for implementation)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🔌 API Integration Notes

### OpenStreetMap (No API Key Required!)
The Hospitals feature uses OpenStreetMap with Leaflet:
- ✅ **No API key needed** - Works out of the box
- ✅ **Free and open-source** - No usage limits or costs
- ✅ **Privacy-focused** - No tracking or data collection
- ✅ **Customizable** - Full control over map styling and markers
- ✅ **Dark mode support** - Custom CSS for theme integration

### Gemini AI Integration
To enable real AI diagnosis:
1. Get a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add to your `.env` file: `VITE_GEMINI_API_KEY=your_key`
3. Update the AI diagnosis service to use the actual API endpoint

### WebSocket Server
For production deployment:
1. Set up a WebSocket server (Node.js with Socket.io recommended)
2. Implement the following namespaces:
   - `/emergency` - Emergency service updates
   - `/chat` - Real-time messaging
   - `/consultation` - Video consultation signaling
3. Update WebSocket URLs in the respective components

### Backend API Endpoints
The following endpoints need to be implemented:
- `POST /api/v1/emergency` - Create emergency request
- `GET /api/v1/hospitals/nearby` - Get nearby hospitals
- `POST /api/v1/diagnosis/ai` - Process AI diagnosis
- `WebSocket /api/v1/chat` - Real-time messaging
- `GET /api/v1/messages/:conversationId` - Get message history
- `POST /api/v1/appointments/book` - Book appointment with specialist

## 💬 Support

For support, email support@sanjeeva.ai or create an issue in the repository.

## 🙏 Acknowledgments

- Built with modern web technologies
- Designed for healthcare professionals and patients
- Focused on user experience and accessibility
- Emergency and real-time features for critical healthcare needs
- AI-powered diagnostics for better healthcare outcomes