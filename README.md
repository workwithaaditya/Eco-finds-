# 🌿 EcoFinds - Sustainable Marketplace

A full-stack sustainable marketplace web application similar to OLX, built with modern technologies and focused on promoting eco-friendly consumption and reuse of products.

## 🚀 Features

### ✅ Completed Features
- **User Authentication**: Signup, login, JWT-based sessions
- **Product Management**: Create, read, update, delete products
- **Marketplace**: Browse products with advanced filtering
- **Purchase System**: Buy products and track purchases
- **Database**: PostgreSQL/SQLite with Prisma ORM
- **Security**: Password hashing, input validation, CORS protection
- **TypeScript**: Full type safety across the stack

### 🎯 Core Functionality
- **🔐 Authentication System**
  - User registration with email validation
  - Secure login with JWT tokens
  - Password requirements and hashing
  
- **🛍️ Marketplace Features**
  - Browse all available products
  - Advanced filtering (category, condition, price, location)
  - Search functionality
  - Product sorting options
  - Pagination for performance
  
- **📦 Product Management**
  - Create product listings with photos
  - Multiple categories (Electronics, Furniture, Clothing, etc.)
  - Condition tracking (New, Like New, Good, Fair, Poor)
  - Location-based listings
  - Price negotiation flags
  
- **💰 Transaction System**
  - Purchase products securely
  - Transaction history
  - Purchase status tracking
  - Seller-buyer connection

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (dev) / PostgreSQL (production)
- **ORM**: Prisma
- **Authentication**: JWT + bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors

### Frontend
- **Language**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS with responsive design
- **API Communication**: Fetch API
- **State Management**: localStorage for auth

### Database Schema
```prisma
model User {
  id           Int      @id @default(autoincrement())
  email        String   @unique
  name         String
  passwordHash String
  phone        String?
  avatar       String?
  isVerified   Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  products     Product[]
  purchases    Purchase[]
  reviews      Review[]
}

model Product {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  price       Float
  imageUrl    String?
  category    Category
  condition   Condition
  status      ProductStatus
  location    String?
  isNegotiable Boolean
  views       Int
  sellerId    Int
  
  seller      User
  purchases   Purchase[]
  reviews     Review[]
}

model Purchase {
  id         Int    @id @default(autoincrement())
  finalPrice Float
  status     PurchaseStatus
  notes      String?
  buyerId    Int
  productId  Int
  
  buyer      User
  product    Product
}
```

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Git**

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd ecofinds-marketplace
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=3000
NODE_ENV=development

# For PostgreSQL (optional)
# DATABASE_URL="postgresql://username:password@localhost:5432/ecofinds?schema=public"
```

### 4. Database Setup
```bash
# Generate Prisma Client
npx prisma generate

# Create database and tables
npx prisma db push

# Seed with sample data
npm run db:seed
```

### 5. Build and Start
```bash
# Build TypeScript
npm run build

# Start development server
npm run dev

# Or start production server
npm start
```

### 6. Access the Application
- **Frontend**: http://localhost:3000
- **API Health Check**: http://localhost:3000/api/health
- **Database Studio**: `npx prisma studio`

## 📖 API Documentation

### Authentication Endpoints
```
POST /api/auth/signup     - Register new user
POST /api/auth/login      - Login user
GET  /api/auth/me         - Get current user profile
PUT  /api/auth/profile    - Update user profile
```

### Product Endpoints
```
GET    /api/products           - Get all products (with filters)
GET    /api/products/:id       - Get single product
POST   /api/products           - Create product (auth required)
PUT    /api/products/:id       - Update product (owner only)
DELETE /api/products/:id       - Delete product (owner only)
GET    /api/products/my-products - Get user's products
POST   /api/products/:id/buy   - Purchase product
```

### Request Examples

#### User Registration
```javascript
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "phone": "+91-9876543210"
}
```

#### Create Product
```javascript
POST /api/products
Headers: { Authorization: "Bearer <jwt_token>" }
{
  "title": "MacBook Pro 13\" - Like New",
  "description": "Barely used MacBook Pro...",
  "price": 85000,
  "category": "ELECTRONICS",
  "condition": "LIKE_NEW",
  "location": "Bangalore, Karnataka",
  "isNegotiable": true
}
```

#### Purchase Product
```javascript
POST /api/products/123/buy
Headers: { Authorization: "Bearer <jwt_token>" }
{
  "finalPrice": 80000,
  "notes": "Thanks for the great product!"
}
```

## 🧪 Sample Data

The application comes with seeded sample data:

### Sample Users
- **john.doe@example.com** / password123
- **jane.smith@example.com** / password123  
- **mike.johnson@example.com** / password123

### Sample Products
- MacBook Pro 13\" (Electronics) - ₹85,000
- Vintage Teak Wood Dining Table (Furniture) - ₹15,000
- Organic Cotton Kurta Set (Clothing) - ₹1,200
- Programming Books Collection (Books) - ₹3,500
- Royal Enfield Classic 350 (Vehicles) - ₹1,25,000

## 🔧 Development

### Available Scripts
```bash
npm run dev        # Start development server with auto-reload
npm run build      # Compile TypeScript to JavaScript
npm start          # Start production server
npm run db:push    # Push schema changes to database
npm run db:studio  # Open Prisma database browser
npm run db:seed    # Seed database with sample data
npm run db:reset   # Reset database and reseed
```

### Project Structure
```
src/
├── controllers/      # Business logic
├── middleware/       # Auth, validation, etc.
├── routes/          # API route definitions
├── types/           # TypeScript interfaces
├── utils/           # Helper functions
└── server.ts        # Main server file

prisma/
├── schema.prisma    # Database schema
└── seed.js         # Sample data

public/
├── js/             # Frontend JavaScript
└── css/            # Additional stylesheets

# Frontend pages
├── index.html      # Landing page
├── login.html      # Login page
├── signup.html     # Registration page
├── marketplace.html # Product browsing
├── home.html       # Dashboard
├── sell.html       # Create product
└── *.css          # Stylesheets
```

## 🔒 Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: express-validator for all inputs
- **SQL Injection Protection**: Prisma ORM prevents SQL injection
- **CORS Protection**: Configured for specific origins
- **Rate Limiting**: Ready for production rate limiting
- **Helmet.js**: Security headers protection

## 🌐 Frontend Integration Examples

### Authentication
```javascript
// Login
const response = await apiRequest('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
});

// Store token
auth.setToken(response.data.token);
auth.setUser(response.data.user);
```

### Product Management
```javascript
// Get products with filters
const params = new URLSearchParams({
  category: 'ELECTRONICS',
  condition: 'GOOD',
  maxPrice: '50000',
  page: '1',
  limit: '12'
});

const products = await apiRequest(`/products?${params}`);

// Purchase product
await apiRequest(`/products/${productId}/buy`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${auth.getToken()}` },
  body: JSON.stringify({ finalPrice: 45000 })
});
```

## 🚀 Production Deployment

### Environment Variables for Production
```env
NODE_ENV=production
DATABASE_URL="postgresql://..."
JWT_SECRET="your-production-secret-key"
JWT_EXPIRES_IN="7d"
FRONTEND_URL="https://your-domain.com"
PORT=3000
```

### Build for Production
```bash
npm run build
npm start
```

### Database Migration (PostgreSQL)
```bash
# Switch to PostgreSQL in schema.prisma
# Update DATABASE_URL in .env
npx prisma db push
npm run db:seed
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🌱 Sustainability Mission

EcoFinds promotes:
- **Circular Economy**: Extending product lifecycles
- **Reduced Waste**: Encouraging reuse over disposal
- **Community Building**: Connecting eco-conscious individuals
- **Sustainable Consumption**: Making second-hand shopping appealing

---

**Happy Sustainable Shopping! 🌿♻️**
