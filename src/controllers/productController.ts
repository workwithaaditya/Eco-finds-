import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { prisma } from '../utils/prisma';
import { 
  CreateProductRequest, 
  UpdateProductRequest, 
  ProductFilters, 
  ApiResponse, 
  ProductListResponse,
  ProductResponse 
} from '../types';
import { Category, Condition, ProductStatus } from '@prisma/client';

/**
 * Get all products with filtering and pagination
 * GET /api/products
 */
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      category,
      condition,
      minPrice,
      maxPrice,
      location,
      search,
      sellerId,
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    }: ProductFilters = req.query as any;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Build where clause
    const where: any = {
      status: ProductStatus.AVAILABLE
    };

    if (category) where.category = category;
    if (condition) where.condition = condition;
    if (sellerId) where.sellerId = Number(sellerId);
    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive'
      };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Get products with pagination
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          seller: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
              isVerified: true
            }
          }
        },
        orderBy: {
          [sortBy]: sortOrder
        },
        skip,
        take
      }),
      prisma.product.count({ where })
    ]);

    const hasMore = skip + take < total;

    const response: ApiResponse<ProductListResponse> = {
      success: true,
      data: {
        products,
        total,
        page: Number(page),
        limit: Number(limit),
        hasMore
      }
    };

    res.json(response);

  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get single product by ID
 * GET /api/products/:id
 */
export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            isVerified: true
          }
        }
      }
    });

    if (!product) {
      res.status(404).json({
        success: false,
        error: 'Product not found'
      });
      return;
    }

    // Increment view count (don't await to avoid blocking)
    prisma.product.update({
      where: { id: Number(id) },
      data: { views: { increment: 1 } }
    }).catch(console.error);

    const response: ApiResponse<ProductResponse> = {
      success: true,
      data: product
    };

    res.json(response);

  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Create new product
 * POST /api/products
 */
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors: errors.array()
      });
      return;
    }

    const {
      title,
      description,
      price,
      category,
      condition = Condition.GOOD,
      location,
      isNegotiable = true,
      imageUrl
    }: CreateProductRequest = req.body;

    const product = await prisma.product.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        category,
        condition,
        location: location?.trim(),
        isNegotiable,
        imageUrl,
        sellerId: req.user.id
      },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            isVerified: true
          }
        }
      }
    });

    const response: ApiResponse<ProductResponse> = {
      success: true,
      message: 'Product created successfully',
      data: product
    };

    res.status(201).json(response);

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Update product
 * PUT /api/products/:id
 */
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const { id } = req.params;

    // Check if product exists and belongs to user
    const existingProduct = await prisma.product.findUnique({
      where: { id: Number(id) }
    });

    if (!existingProduct) {
      res.status(404).json({
        success: false,
        error: 'Product not found'
      });
      return;
    }

    if (existingProduct.sellerId !== req.user.id) {
      res.status(403).json({
        success: false,
        error: 'You can only edit your own products'
      });
      return;
    }

    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        errors: errors.array()
      });
      return;
    }

    const updateData: any = {};
    const {
      title,
      description,
      price,
      category,
      condition,
      location,
      isNegotiable,
      imageUrl,
      status
    }: UpdateProductRequest = req.body;

    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (price !== undefined) updateData.price = Number(price);
    if (category !== undefined) updateData.category = category;
    if (condition !== undefined) updateData.condition = condition;
    if (location !== undefined) updateData.location = location?.trim();
    if (isNegotiable !== undefined) updateData.isNegotiable = isNegotiable;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (status !== undefined) updateData.status = status;

    const product = await prisma.product.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            isVerified: true
          }
        }
      }
    });

    const response: ApiResponse<ProductResponse> = {
      success: true,
      message: 'Product updated successfully',
      data: product
    };

    res.json(response);

  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Delete product
 * DELETE /api/products/:id
 */
export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const { id } = req.params;

    // Check if product exists and belongs to user
    const existingProduct = await prisma.product.findUnique({
      where: { id: Number(id) }
    });

    if (!existingProduct) {
      res.status(404).json({
        success: false,
        error: 'Product not found'
      });
      return;
    }

    if (existingProduct.sellerId !== req.user.id) {
      res.status(403).json({
        success: false,
        error: 'You can only delete your own products'
      });
      return;
    }

    // Soft delete by updating status instead of hard delete
    await prisma.product.update({
      where: { id: Number(id) },
      data: { status: ProductStatus.DELETED }
    });

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Get user's own products
 * GET /api/products/my-products
 */
export const getMyProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const products = await prisma.product.findMany({
      where: { 
        sellerId: req.user.id,
        status: { not: ProductStatus.DELETED }
      },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            isVerified: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: products
    });

  } catch (error) {
    console.error('Get my products error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

/**
 * Mark product as sold
 * POST /api/products/:id/buy
 */
export const buyProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const { id } = req.params;
    const { finalPrice, notes } = req.body;

    // Check if product exists and is available
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        seller: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!product) {
      res.status(404).json({
        success: false,
        error: 'Product not found'
      });
      return;
    }

    if (product.status !== ProductStatus.AVAILABLE) {
      res.status(400).json({
        success: false,
        error: 'Product is no longer available'
      });
      return;
    }

    if (product.sellerId === req.user.id) {
      res.status(400).json({
        success: false,
        error: 'You cannot buy your own product'
      });
      return;
    }

    // Create purchase and mark product as sold in a transaction
    const result = await prisma.$transaction(async (prisma) => {
      // Create purchase record
      const purchase = await prisma.purchase.create({
        data: {
          buyerId: req.user!.id,
          productId: Number(id),
          finalPrice: finalPrice || product.price,
          notes
        },
        include: {
          product: {
            include: {
              seller: {
                select: { id: true, name: true, email: true, avatar: true, isVerified: true }
              }
            }
          },
          buyer: {
            select: { id: true, name: true, email: true, avatar: true, isVerified: true }
          }
        }
      });

      // Mark product as sold
      await prisma.product.update({
        where: { id: Number(id) },
        data: { status: ProductStatus.SOLD }
      });

      return purchase;
    });

    res.status(201).json({
      success: true,
      message: 'Product purchased successfully',
      data: result
    });

  } catch (error) {
    console.error('Buy product error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};