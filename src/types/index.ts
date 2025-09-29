// Type definitions for EcoFinds Marketplace API
import { User, Product, Purchase, Review, Category, Condition, ProductStatus, PurchaseStatus } from '@prisma/client';

// Request/Response interfaces
export interface SignupRequest {
  email: string;
  name: string;
  password: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: UserProfile;
  token: string;
}

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  phone?: string | null;
  avatar?: string | null;
  isVerified: boolean;
  createdAt: Date;
}

export interface CreateProductRequest {
  title: string;
  description: string;
  price: number;
  category: Category;
  condition?: Condition;
  location?: string;
  isNegotiable?: boolean;
  imageUrl?: string;
}

export interface UpdateProductRequest {
  title?: string;
  description?: string;
  price?: number;
  category?: Category;
  condition?: Condition;
  location?: string;
  isNegotiable?: boolean;
  imageUrl?: string;
  status?: ProductStatus;
}

export interface ProductResponse {
  id: number;
  title: string;
  description: string;
  price: number;
  imageUrl?: string | null;
  category: Category;
  condition: Condition;
  status: ProductStatus;
  location?: string | null;
  isNegotiable: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
  seller: {
    id: number;
    name: string;
    email: string;
    avatar?: string | null;
    isVerified: boolean;
  };
}

export interface ProductListResponse {
  products: ProductResponse[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface PurchaseProductRequest {
  finalPrice: number;
  notes?: string;
}

export interface PurchaseResponse {
  id: number;
  finalPrice: number;
  status: PurchaseStatus;
  notes?: string;
  createdAt: Date;
  product: ProductResponse;
  buyer: UserProfile;
}

export interface CreateReviewRequest {
  rating: number; // 1-5
  comment?: string;
  productId?: number;
}

// Query parameters
export interface ProductFilters {
  category?: Category;
  condition?: Condition;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  search?: string;
  sellerId?: number;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'price' | 'views';
  sortOrder?: 'asc' | 'desc';
}

// Extended Prisma types
export interface ProductWithSeller extends Product {
  seller: UserProfile;
}

export interface PurchaseWithDetails extends Purchase {
  product: ProductWithSeller;
  buyer: UserProfile;
}

export interface UserWithStats extends User {
  _count: {
    products: number;
    purchases: number;
    reviews: number;
    receivedReviews: number;
  };
  avgRating?: number;
}

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

// Error types
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// JWT payload
export interface JwtPayload {
  userId: number;
  email: string;
  iat?: number;
  exp?: number;
}

// Express Request with authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: UserProfile;
    }
  }
}

export {};