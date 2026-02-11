import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // Limpieza (orden importa por FK)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // USERS (5)
  const users = await prisma.user.createMany({
    data: [
      { email: "ana@quickgo.com", name: "Ana", password: "123456", isAdmin: true },
      { email: "luis@quickgo.com", name: "Luis", password: "123456", isAdmin: false },
      { email: "maria@quickgo.com", name: "María", password: "123456", isAdmin: false },
      { email: "carlos@quickgo.com", name: "Carlos", password: "123456", isAdmin: false },
      { email: "sofia@quickgo.com", name: "Sofía", password: "123456", isAdmin: false },
    ],
  });

  // PRODUCTS (5)
  await prisma.product.createMany({
    data: [
      { sku: "PAN-001", name: "Pan", price: 1.5, stock: 10 },
      { sku: "LEC-001", name: "Leche", price: 2.0, stock: 8 },
      { sku: "QUE-001", name: "Queso", price: 3.5, stock: 5 },
      { sku: "CAF-001", name: "Café", price: 4.0, stock: 12 },
      { sku: "AZU-001", name: "Azúcar", price: 1.2, stock: 20 },
    ],
  });

  // Leer IDs reales
  const dbUsers = await prisma.user.findMany({ orderBy: { id: "asc" } });
  const products = await prisma.product.findMany({ orderBy: { id: "asc" } });

  // ORDERS + ITEMS (con unitPrice)
  await prisma.order.create({
    data: {
      userId: dbUsers[0].id,
      status: "PENDING",
      items: {
        create: [
          { productId: products[0].id, quantity: 2, unitPrice: products[0].price },
          { productId: products[1].id, quantity: 1, unitPrice: products[1].price },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      userId: dbUsers[1].id,
      status: "PAID",
      items: {
        create: [
          { productId: products[2].id, quantity: 1, unitPrice: products[2].price },
          { productId: products[4].id, quantity: 3, unitPrice: products[4].price },
        ],
      },
    },
  });

  console.log("✅ Seed completado: Users, Products, Orders y OrderItems insertados");
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error("❌ Error en seed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
