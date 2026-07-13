# Comic Crate

Comic Crate is a full-stack comic discovery and rating platform that enables users to explore, review, and manage their favorite comics through an interactive and user-friendly web interface.
## Features

### 🎨 Frontend Features
- **Modern React UI** with responsive design
- **Comic Library** with search, filtering, and sorting
- **Comic Detail Pages** with chapter listings
- **Chapter Reader** with page navigation
- **User Authentication** (Login/Register)
- **Subscription Management** with premium features
- **Premium Content Access** for subscribed users

### 🔧 Backend Features
- **RESTful API** built with Express.js
- **MongoDB** database with Mongoose ODM
- **JWT Authentication** with bcrypt password hashing
- **Subscription System** with premium content access
- **File Upload** support with Cloudinary integration
- **CORS** enabled for frontend communication

## Tech Stack

### Frontend
- **React 19** - UI framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **Lucide React** - Icons
- **CSS3** - Styling with modern features

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Cloudinary** - Image storage and optimization
- **CORS** - Cross-origin resource sharing

## Project Structure

```
comic-crate/
├── backend/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── comicController.js # Comic management
│   │   └── subscriptionController.js # Subscription logic
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── models/
│   │   ├── User.js            # User schema
│   │   ├── Comic.js           # Comic schema
│   │   ├── Chapter.js          # Chapter schema
│   │   └── Subscription.js    # Subscription schema
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   ├── comics.js          # Comic routes
│   │   └── subscription.js    # Subscription routes
│   ├── server.js              # Main server file
│   └── package.json           # Backend dependencies
├── frontend/
│   ├── public/
│   │   └── index.html         # HTML template
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── context/
│   │   │   └── AuthContext.js # Authentication context
│   │   ├── utils/
│   │   │   └── api.js         # API configuration
│   │   ├── *.css              # Component styles
│   │   ├── App.js             # Main app component
│   │   └── index.js           # App entry point
│   └── package.json           # Frontend dependencies
└── README.md                  # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/comic-crate
JWT_SECRET=your-super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Comics
- `GET /api/comics` - Get all comics
- `GET /api/comics/:id` - Get single comic with chapters
- `GET /api/comics/:comicId/chapter/:chapterNumber` - Get chapter (protected)
- `POST /api/comics` - Create comic (admin)
- `POST /api/comics/chapter` - Create chapter (admin)

### Subscriptions
- `POST /api/subscriptions` - Create subscription (protected)
- `GET /api/subscriptions` - Get user subscriptions (protected)
- `PUT /api/subscriptions/:id/cancel` - Cancel subscription (protected)

## Features Overview

### Comic Library
- Browse all available comics
- Search by title or author
- Filter by genre
- Sort by newest, oldest, title, views, or rating
- Responsive grid layout with comic covers

### Comic Details
- View comic information and description
- See all chapters (free and premium)
- Premium content indicators
- Subscription prompts for non-premium users

### Chapter Reader
- Page-by-page navigation
- Page selector dropdown
- Previous/Next navigation
- Premium content access control
- Responsive image display

### User Authentication
- Secure registration and login
- JWT token-based authentication
- Password validation
- User session management

### Subscription System
- Monthly and yearly subscription plans
- Premium content access
- Subscription management
- Payment integration ready (mock implementation)

## Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  isPremium: Boolean (default: false),
  subscriptionEndDate: Date,
  createdAt: Date
}
```

### Comic Model
```javascript
{
  title: String (required, unique),
  description: String (required),
  author: String (required),
  coverImage: String (required),
  genre: String (required, enum),
  totalChapters: Number (default: 0),
  status: String (enum: Ongoing, Completed, Hiatus),
  rating: Number (min: 0, max: 5),
  views: Number (default: 0),
  createdAt: Date
}
```

### Chapter Model
```javascript
{
  comicId: ObjectId (ref: Comic),
  chapterNumber: Number (required),
  title: String (required),
  pages: [{
    pageNumber: Number,
    imageUrl: String
  }],
  isFree: Boolean (default: false),
  createdAt: Date
}
```

### Subscription Model
```javascript
{
  userId: ObjectId (ref: User),
  plan: String (enum: monthly, yearly),
  price: Number (required),
  endDate: Date (required),
  paymentMethod: String,
  transactionId: String,
  isActive: Boolean (default: true),
  createdAt: Date
}
```

## Development

### Running in Development Mode

1. Start MongoDB (if running locally)
2. Start the backend server:
```bash
cd backend
npm run dev
```
3. Start the frontend development server:
```bash
cd frontend
npm start
```

### Building for Production

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Start the backend in production mode:
```bash
cd backend
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Future Enhancements

- [ ] Real payment integration (Stripe/PayPal)
- [ ] User profiles and reading history
- [ ] Comic ratings and reviews
- [ ] Social features (sharing, comments)
- [ ] Mobile app (React Native)
- [ ] Admin dashboard
- [ ] Content management system
- [ ] Advanced search with filters
- [ ] Offline reading capability
- [ ] Push notifications for new chapters

## Support

If you encounter any issues or have questions, please open an issue on GitHub or contact the development team.

---

**Comic Crate** - Bringing amazing stories to life, one page at a time! 📚✨
