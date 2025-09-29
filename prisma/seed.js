const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding EcoFinds Marketplace database...');

  // Create sample users
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const user1 = await prisma.user.create({
    data: {
      email: 'john.doe@example.com',
      name: 'John Doe',
      passwordHash: hashedPassword,
      phone: '+91-9876543210',
      isVerified: true,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'jane.smith@example.com',
      name: 'Jane Smith',
      passwordHash: hashedPassword,
      phone: '+91-8765432109',
      isVerified: true,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'mike.johnson@example.com',
      name: 'Mike Johnson',
      passwordHash: hashedPassword,
      phone: '+91-7654321098',
      isVerified: false,
    },
  });

  // Create sample products
  await prisma.product.createMany({
    data: [
      {
        title: 'MacBook Pro 13" - Like New',
        description: 'Barely used MacBook Pro 13" 2021 model with M1 chip. Perfect condition, comes with original charger and box. Great for students and professionals. Selling due to upgrade.',
        price: 85000,
        category: 'ELECTRONICS',
        condition: 'LIKE_NEW',
        location: 'Bangalore, Karnataka',
        isNegotiable: true,
        sellerId: user1.id,
        views: 127,
      },
      {
        title: 'Vintage Teak Wood Dining Table',
        description: 'Beautiful handcrafted teak wood dining table for 6 people. 50+ years old, well-maintained family heirloom. Minor wear but very sturdy. Perfect for sustainable living.',
        price: 15000,
        category: 'FURNITURE',
        condition: 'GOOD',
        location: 'Delhi, Delhi',
        isNegotiable: true,
        sellerId: user2.id,
        views: 89,
      },
      {
        title: 'Organic Cotton Kurta Set - New',
        description: 'Brand new organic cotton kurta set for women. Size M. Handloom fabric, natural dyes. Never worn, still has tags. Supporting sustainable fashion.',
        price: 1200,
        category: 'CLOTHING',
        condition: 'NEW',
        location: 'Mumbai, Maharashtra',
        isNegotiable: false,
        sellerId: user3.id,
        views: 45,
      },
      {
        title: 'Programming Books Collection',
        description: 'Collection of 8 programming books: JavaScript, Python, React, Node.js, Database Design, System Design, and more. All in excellent condition. Perfect for CS students.',
        price: 3500,
        category: 'BOOKS',
        condition: 'GOOD',
        location: 'Pune, Maharashtra',
        isNegotiable: true,
        sellerId: user1.id,
        views: 156,
      },
      {
        title: 'Royal Enfield Classic 350 - 2019',
        description: 'Well-maintained Royal Enfield Classic 350. Single owner, all papers clear. 28,000 km driven. Regular servicing done. New tires and battery. Ready to ride!',
        price: 125000,
        category: 'VEHICLES',
        condition: 'GOOD',
        location: 'Chennai, Tamil Nadu',
        isNegotiable: true,
        sellerId: user2.id,
        views: 234,
      },
      {
        title: 'Indoor Plant Collection',
        description: 'Collection of 10 indoor plants including Money Plant, Snake Plant, Peace Lily, and more. All healthy and well-maintained. Perfect for home decoration and air purification.',
        price: 2000,
        category: 'HOME_GARDEN',
        condition: 'GOOD',
        location: 'Hyderabad, Telangana',
        isNegotiable: true,
        sellerId: user3.id,
        views: 67,
      },
      {
        title: 'Cricket Kit - Complete Set',
        description: 'Complete cricket kit including bat, pads, gloves, helmet, and bag. Good condition, lightly used. Perfect for school/college level cricket. Great for budding cricketers.',
        price: 4500,
        category: 'SPORTS',
        condition: 'GOOD',
        location: 'Kolkata, West Bengal',
        isNegotiable: true,
        sellerId: user1.id,
        views: 78,
      },
      {
        title: 'Educational Board Games Set',
        description: 'Collection of educational board games for kids aged 6-12. Includes Scrabble, Monopoly, Chess, and educational science games. All complete with original boxes.',
        price: 1800,
        category: 'TOYS',
        condition: 'GOOD',
        location: 'Jaipur, Rajasthan',
        isNegotiable: false,
        sellerId: user2.id,
        views: 56,
      }
    ],
  });

  // Create some sample purchases
  const products = await prisma.product.findMany({ take: 2 });
  
  await prisma.purchase.create({
    data: {
      buyerId: user2.id,
      productId: products[0].id,
      finalPrice: products[0].price - 5000, // Negotiated price
      notes: 'Great condition as described. Thank you!'
    }
  });

  // Mark the purchased product as sold
  await prisma.product.update({
    where: { id: products[0].id },
    data: { status: 'SOLD' }
  });

  // Create some sample reviews
  await prisma.review.createMany({
    data: [
      {
        reviewerId: user2.id,
        reviewedId: user1.id,
        productId: products[0].id,
        rating: 5,
        comment: 'Excellent seller! Product exactly as described. Fast response and smooth transaction.'
      },
      {
        reviewerId: user1.id,
        reviewedId: user2.id,
        rating: 5,
        comment: 'Great buyer! Quick payment and pleasant to deal with.'
      }
    ]
  });

  console.log('✅ Database seeded successfully!');
  console.log('📊 Created:');
  console.log('   - 3 users (john.doe@example.com, jane.smith@example.com, mike.johnson@example.com)');
  console.log('   - 8 products across different categories');
  console.log('   - 1 purchase transaction');
  console.log('   - 2 reviews');
  console.log('💡 Default password for all users: password123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });