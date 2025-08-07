# Reserve App

A mobile application for property reservations built with React Native and Expo.

## Features

- User authentication and profile management
- Property listings with search and filtering
- Booking management
- Messaging system
- Host dashboard
- Payment processing

## Project Structure

The project is organized into two main parts:

1. **Frontend**: React Native application using Expo Router
2. **Backend**: Node.js/Express API server with MySQL database

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- MySQL database

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd reserve-backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file based on the `.env.example` file:
   ```
   cp env.example .env
   ```

4. Update the `.env` file with your MySQL database credentials and other configuration settings.

5. Run database migrations:
   ```
   cd utils/migrations
   node run_migration.js add_is_read_to_messages.sql
   ```

6. Start the backend server:
   ```
   npm start
   ```

### Frontend Setup

1. From the project root, install dependencies:
   ```
   npm install
   ```

2. Update the API URL in `utils/config.js` if needed.

3. Start the Expo development server:
   ```
   npm start
   ```

4. Use the Expo Go app on your mobile device or an emulator to run the application.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user
- `GET /api/auth/logout` - Logout a user
- `GET /api/auth/me` - Get current user details

### Listings
- `GET /api/listings` - Get all listings
- `GET /api/listings/:id` - Get a specific listing
- `POST /api/listings` - Create a new listing (host only)
- `PUT /api/listings/:id` - Update a listing (host only)
- `DELETE /api/listings/:id` - Delete a listing (host only)

### Bookings
- `GET /api/bookings` - Get all bookings for the current user
- `GET /api/bookings/:id` - Get a specific booking
- `POST /api/bookings` - Create a new booking
- `PUT /api/bookings/:id` - Update a booking
- `POST /api/bookings/:id/cancel` - Cancel a booking

### Messages
- `GET /api/messages/conversations` - Get all conversations
- `GET /api/messages/conversations/:userId` - Get messages with a specific user
- `POST /api/messages/conversations/:userId/messages` - Send a message to a user
- `GET /api/messages/unread-count` - Get count of unread messages

### Host Features
- `GET /api/hosts/listings` - Get all listings for the current host
- `GET /api/hosts/reservations/today` - Get today's reservations
- `GET /api/hosts/reservations/upcoming` - Get upcoming reservations
- `GET /api/hosts/listings/:listingId/reservations` - Get reservations for a specific listing
- `POST /api/hosts/listings/:listingId/toggle-status` - Toggle listing active status

## Technologies Used

- React Native
- Expo
- Node.js
- Express
- MySQL
- Socket.io for real-time messaging

## License

This project is licensed under the MIT License.
