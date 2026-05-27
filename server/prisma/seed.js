const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const products = [
  { name: 'Ariel Powder (Small)', description: 'Laundry detergent powder sachet', unit: 'sachet', costPrice: 6.00, sellingPrice: 8.00, marginPct: 25, stock: 120 },
  { name: 'Ariel Powder (Medium)', description: 'Laundry detergent powder 500g', unit: 'pack', costPrice: 45.00, sellingPrice: 58.00, marginPct: 22, stock: 50 },
  { name: 'Joy Dishwashing Liquid (Small)', description: '250ml bottle', unit: 'bottle', costPrice: 22.00, sellingPrice: 28.00, marginPct: 21, stock: 80 },
  { name: 'Joy Dishwashing Liquid (Large)', description: '800ml bottle', unit: 'bottle', costPrice: 58.00, sellingPrice: 72.00, marginPct: 19, stock: 40 },
  { name: 'Surf Powder (Small)', description: 'Laundry detergent sachet', unit: 'sachet', costPrice: 5.50, sellingPrice: 7.00, marginPct: 21, stock: 150 },
  { name: 'Domex Floor Cleaner', description: '500ml bottle disinfectant', unit: 'bottle', costPrice: 35.00, sellingPrice: 45.00, marginPct: 22, stock: 35 },
  { name: 'Zonrox Bleach (Regular)', description: '250ml regular scent', unit: 'bottle', costPrice: 18.00, sellingPrice: 24.00, marginPct: 25, stock: 60 },
  { name: 'Mr. Clean All-Purpose', description: '500ml multipurpose cleaner', unit: 'bottle', costPrice: 42.00, sellingPrice: 55.00, marginPct: 24, stock: 30 },
  { name: 'Tide Powder (Small)', description: 'Tide laundry powder sachet', unit: 'sachet', costPrice: 6.50, sellingPrice: 8.50, marginPct: 23, stock: 100 },
  { name: 'Safeguard Bar Soap', description: 'Classic white antibacterial soap', unit: 'bar', costPrice: 28.00, sellingPrice: 35.00, marginPct: 20, stock: 90 },
];

async function main() {
  console.log('Seeding Tres Bagitos Store...');
  for (const p of products) {
    await prisma.product.create({
      data: {
        name: p.name,
        description: p.description,
        unit: p.unit,
        costPrice: p.costPrice,
        sellingPrice: p.sellingPrice,
        marginPct: p.marginPct,
        stock: { create: { quantity: p.stock, lowStockAlert: 10 } },
      },
    });
  }
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
