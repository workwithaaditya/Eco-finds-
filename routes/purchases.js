const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Purchase a product (authenticated)
router.post('/', authenticateToken, [
  body('productId').isInt({ min: 1 }),
  body('quantity').optional().isInt({ min: 1 }).default(1),
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { productId, quantity = 1 } = req.body;

    // Check if product exists and is available
    const product = await prisma.product.findUnique({
      where: { id: parseInt(productId) },
      include: {
        seller: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (!product.isAvailable) {
      return res.status(400).json({ error: 'Product is no longer available' });
    }

    if (product.sellerId === req.user.id) {
      return res.status(400).json({ error: 'You cannot purchase your own product' });
    }

    const totalPrice = product.price * quantity;

    // Create purchase record and mark product as sold
    const result = await prisma.$transaction(async (prisma) => {
      // Create purchase
      const purchase = await prisma.purchase.create({
        data: {
          buyerId: req.user.id,
          productId: parseInt(productId),
          quantity,
          totalPrice,
          status: 'completed'
        },
        include: {
          product: {
            include: {
              seller: {
                select: { id: true, name: true, email: true }
              }
            }
          },
          buyer: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      // Mark product as sold
      await prisma.product.update({
        where: { id: parseInt(productId) },
        data: { isAvailable: false }
      });

      return purchase;
    });

    res.status(201).json({
      message: 'Purchase completed successfully',
      purchase: result
    });

  } catch (error) {
    console.error('Error processing purchase:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's purchases (authenticated)
router.get('/my-purchases', authenticateToken, async (req, res) => {
  try {
    const purchases = await prisma.purchase.findMany({
      where: { buyerId: req.user.id },
      include: {
        product: {
          include: {
            seller: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(purchases);
  } catch (error) {
    console.error('Error fetching purchases:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's sales (authenticated)
router.get('/my-sales', authenticateToken, async (req, res) => {
  try {
    const sales = await prisma.purchase.findMany({
      where: { 
        product: {
          sellerId: req.user.id
        }
      },
      include: {
        product: true,
        buyer: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(sales);
  } catch (error) {
    console.error('Error fetching sales:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get specific purchase details (authenticated)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const purchase = await prisma.purchase.findUnique({
      where: { id: parseInt(id) },
      include: {
        product: {
          include: {
            seller: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        buyer: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    // Check if user is either buyer or seller
    if (purchase.buyerId !== req.user.id && purchase.product.sellerId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(purchase);
  } catch (error) {
    console.error('Error fetching purchase:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;