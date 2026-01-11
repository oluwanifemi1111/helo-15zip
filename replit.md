# AfroConnect - Dating App

## Overview
AfroConnect is a modern, location-based dating application built with React Native (Expo) for cross-platform mobile support. The app enables users to discover potential matches through a swipe-based interface, featuring real-time chat, video/voice calls, stories, profile verification, and premium features. The application uses a gateway proxy architecture with a Node.js/Express backend and MongoDB database.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54, supporting iOS, Android, and web platforms
- **Navigation**: React Navigation v7 with native stack and bottom tab navigators, custom animated tab bar
- **State Management**: React Context API for authentication (`useAuth`), theming (`useTheme`), and language (`useLanguage`); AsyncStorage for persistent client-side data
- **UI Components**: Custom themed components with light/dark mode support, Reanimated v4 for animations and gestures, expo-image for optimized image loading
- **Path Aliasing**: Uses `@/` prefix mapped to project root via babel module-resolver

### Backend Architecture
- **Framework**: Node.js with Express.js (v5)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based token authentication with bcryptjs for password hashing
- **Real-time Communication**: Socket.io for WebSockets (chat, presence, call signaling)
- **File Uploads**: Multer middleware integrated with Cloudinary for image storage
- **Email**: Nodemailer for transactional emails (OTP, password resets)
- **API Structure**: RESTful endpoints under `/api/*`, protected by JWT middleware

### Gateway Proxy Architecture
The app uses a gateway server (port 5000) that routes requests:
- `/api/*` and `/socket.io/*` → Backend server (port 3001)
- All other requests → Expo Web server (port 3002)

This allows a single public endpoint to serve both the frontend and backend.

### Key Features
- **Discovery & Matching**: Location-based filtering with age/gender preferences, swipe mechanics
- **Chat System**: Real-time messaging with typing indicators, read receipts, image/audio messages, message reactions
- **Calls**: Voice and video calling via Agora SDK integration
- **Stories**: Ephemeral content similar to social media stories
- **Verification**: Multi-step photo verification with ID scan and selfie poses
- **Premium Features**: Boost profiles, super likes, analytics dashboard
- **Admin Dashboard**: User management, report handling, verification review
- **Internationalization**: Support for 12 languages including African languages (Swahili, Yoruba, Igbo, Hausa, Zulu, Xhosa, Amharic)

## External Dependencies

### Third-Party Services
- **Cloudinary**: Image and media file storage/CDN
- **Agora**: Real-time voice and video calling (agora-rtc-sdk-ng, agora-access-token)
- **SendGrid**: Email delivery service (@sendgrid/mail)
- **Stripe**: Payment processing for premium features
- **Expo Push Notifications**: Mobile push notifications via expo-server-sdk

### Database
- **MongoDB**: Primary database accessed via Mongoose ODM (connection string in `MONGODB_URI` environment variable)

### Environment Variables Required
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for JWT token signing
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials
- `AGORA_APP_ID`, `AGORA_APP_CERTIFICATE`: Agora SDK credentials
- `SENDGRID_API_KEY`: SendGrid email service
- `STRIPE_SECRET_KEY`: Stripe payment processing
- `EXPO_PUBLIC_API_URL`: Public API URL for frontend