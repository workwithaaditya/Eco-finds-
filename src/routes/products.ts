import { Router } from 'express';
import { body, query } from 'express-validator';
import { 
  getProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  getMyProducts,
  buyProduct 
} from '../controllers/productController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();

/**
 * @route   GET /api/products
 * @desc    Get all products with filtering and pagination
 * @access  Public
 */
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Minimum price must be a positive number'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Maximum price must be a positive number'),
  query('category').optional().isIn(['ELECTRONICS', 'FURNITURE', 'CLOTHING', 'BOOKS', 'VEHICLES', 'HOME_GARDEN', 'SPORTS', 'TOYS', 'OTHER']),
  query('condition').optional().isIn(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR']),
  query('sortBy').optional().isIn(['createdAt', 'price', 'views']),
  query('sortOrder').optional().isIn(['asc', 'desc'])
], optionalAuth, getProducts);

/**
 * @route   GET /api/products/my-products
 * @desc    Get current user's products
 * @access  Private
 */
router.get('/my-products', authenticateToken, getMyProducts);

/**
 * @route   GET /api/products/:id
 * @desc    Get single product by ID
 * @access  Public
 */
router.get('/:id', [
  query('id').isInt({ min: 1 }).withMessage('Product ID must be a positive integer')
], optionalAuth, getProductById);

/**
 * @route   POST /api/products
 * @desc    Create a new product
 * @access  Private
 */
router.post('/', authenticateToken, [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('price')
    .isFloat({ min: 0.01 })
    .withMessage('Price must be a positive number'),
  body('category')
    .isIn(['ELECTRONICS', 'FURNITURE', 'CLOTHING', 'BOOKS', 'VEHICLES', 'HOME_GARDEN', 'SPORTS', 'TOYS', 'OTHER'])
    .withMessage('Please select a valid category'),
  body('condition')
    .optional()
    .isIn(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR'])
    .withMessage('Please select a valid condition'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location must be less than 100 characters'),
  body('isNegotiable')
    .optional()
    .isBoolean()
    .withMessage('isNegotiable must be a boolean'),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('Please provide a valid image URL')
], createProduct);

/**
 * @route   PUT /api/products/:id
 * @desc    Update a product
 * @access  Private (only owner)
 */
router.put('/:id', authenticateToken, [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Price must be a positive number'),
  body('category')
    .optional()
    .isIn(['ELECTRONICS', 'FURNITURE', 'CLOTHING', 'BOOKS', 'VEHICLES', 'HOME_GARDEN', 'SPORTS', 'TOYS', 'OTHER'])
    .withMessage('Please select a valid category'),
  body('condition')
    .optional()
    .isIn(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR'])
    .withMessage('Please select a valid condition'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location must be less than 100 characters'),
  body('isNegotiable')
    .optional()
    .isBoolean()
    .withMessage('isNegotiable must be a boolean'),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('Please provide a valid image URL'),
  body('status')
    .optional()
    .isIn(['AVAILABLE', 'SOLD', 'RESERVED', 'DELETED'])
    .withMessage('Please select a valid status')
], updateProduct);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete a product
 * @access  Private (only owner)
 */
router.delete('/:id', authenticateToken, deleteProduct);

/**
 * @route   POST /api/products/:id/buy
 * @desc    Purchase a product
 * @access  Private
 */
router.post('/:id/buy', authenticateToken, [
  body('finalPrice')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Final price must be a positive number'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must be less than 500 characters')
], buyProduct);

export default router;