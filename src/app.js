import "dotenv/config";
import express from "express";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

/** Utils */
function toInt(value, fallback = null) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

/** Healthcheck */
app.get("/", (req, res) => {
  res.json({ ok: true, message: "QuickGo API Semana 3 - Prisma OK" });
});

/** Healthcheck */
app.get("/", (req, res) => {
  res.json({ ok: true, message: "QuickGo API Semana 3 - Prisma OK" });
});

/** DEBUG */
app.get("/__debug", (req, res) => {
  res.json({
    ok: true,
    build: "SEMANA3_DEBUG_USERS_ORDERS",
    time: new Date().toISOString(),
  });
});


/** =========================================================
 * USERS (solo lectura para pruebas)
 * ========================================================= */

/** GET /users */
app.get("/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { id: "asc" },
      select: {
        id: true,
        email: true,
        name: true,
        isAdmin: true,
        createdAt: true,
      },
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

/** GET /users/:id */
app.get("/users/:id", async (req, res) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id))
      return res.status(400).json({ error: "id inválido" });

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        isAdmin: true,
        createdAt: true,
      },
    });

    if (!user)
      return res.status(404).json({ error: "Usuario no encontrado" });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener usuario" });
  }
});


/** =========================================================
 * PRODUCTS (CRUD COMPLETO)
 * ========================================================= */

/** GET /products?skip=&take=  (o page/limit) */
app.get("/products", async (req, res) => {
  try {
    const page = toInt(req.query.page, null);
    const limit = toInt(req.query.limit, null);

    const take = limit && limit > 0 ? limit : (toInt(req.query.take, 20) ?? 20);
    const skip =
      page && limit ? (page - 1) * limit : (toInt(req.query.skip, 0) ?? 0);

    const [total, products] = await Promise.all([
      prisma.product.count(),
      prisma.product.findMany({
        orderBy: { id: "asc" },
        skip,
        take,
      }),
    ]);

    res.json({ total, skip, take, data: products });
  } catch (error) {
    console.error("GET /products ERROR:", error);
    res.status(500).json({ error: "Error al obtener productos" });
  }
});

/** GET /products/:id */
app.get("/products/:id", async (req, res) => {
  try {
    const id = toInt(req.params.id);
    if (!id) return res.status(400).json({ error: "id inválido" });

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ error: "Producto no encontrado" });

    res.json(product);
  } catch (error) {
    console.error("GET /products/:id ERROR:", error);
    res.status(500).json({ error: "Error al obtener producto" });
  }
});

/** POST /products
 * body: { sku, name, price, stock }
 */
app.post("/products", async (req, res) => {
  try {
    console.log("POST /products BODY:", req.body);

    const { sku, name, price, stock } = req.body;

    if (!sku || typeof sku !== "string")
      return res.status(400).json({ error: "sku es requerido y debe ser string" });

    if (!name || typeof name !== "string")
      return res.status(400).json({ error: "name es requerido y debe ser string" });

    if (typeof price !== "number")
      return res.status(400).json({ error: "price es requerido y debe ser number" });

    if (!Number.isInteger(stock))
      return res.status(400).json({ error: "stock es requerido y debe ser integer" });

    const created = await prisma.product.create({
      data: { sku, name, price, stock },
    });

    res.status(201).json(created);
  } catch (error) {
    console.error("POST /products ERROR:", error);

    if (error?.code === "P2002") {
      return res.status(409).json({ error: "El sku ya existe (debe ser único)" });
    }

    res.status(500).json({
      error: "Error interno al crear producto",
      details: error.message,
    });
  }
});

/** PUT /products/:id */
app.put("/products/:id", async (req, res) => {
  try {
    const id = toInt(req.params.id);
    if (!id) return res.status(400).json({ error: "id inválido" });

    const { sku, name, price, stock } = req.body;

    if (!sku || typeof sku !== "string")
      return res.status(400).json({ error: "sku es requerido y debe ser string" });

    if (!name || typeof name !== "string")
      return res.status(400).json({ error: "name es requerido y debe ser string" });

    if (typeof price !== "number")
      return res.status(400).json({ error: "price es requerido y debe ser number" });

    if (!Number.isInteger(stock))
      return res.status(400).json({ error: "stock es requerido y debe ser integer" });

    const updated = await prisma.product.update({
      where: { id },
      data: { sku, name, price, stock },
    });

    res.json(updated);
  } catch (error) {
    console.error("PUT /products/:id ERROR:", error);

    if (error?.code === "P2025") return res.status(404).json({ error: "Producto no encontrado" });
    if (error?.code === "P2002") return res.status(409).json({ error: "El sku ya existe (debe ser único)" });

    res.status(500).json({ error: "Error al actualizar producto" });
  }
});

/** PATCH /products/:id */
app.patch("/products/:id", async (req, res) => {
  try {
    const id = toInt(req.params.id);
    if (!id) return res.status(400).json({ error: "id inválido" });

    const { sku, name, price, stock } = req.body;

    const data = {};
    if (sku !== undefined) {
      if (typeof sku !== "string") return res.status(400).json({ error: "sku debe ser string" });
      data.sku = sku;
    }
    if (name !== undefined) {
      if (typeof name !== "string") return res.status(400).json({ error: "name debe ser string" });
      data.name = name;
    }
    if (price !== undefined) {
      if (typeof price !== "number") return res.status(400).json({ error: "price debe ser number" });
      data.price = price;
    }
    if (stock !== undefined) {
      if (!Number.isInteger(stock)) return res.status(400).json({ error: "stock debe ser integer" });
      data.stock = stock;
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    res.json(updated);
  } catch (error) {
    console.error("PATCH /products/:id ERROR:", error);

    if (error?.code === "P2025") return res.status(404).json({ error: "Producto no encontrado" });
    if (error?.code === "P2002") return res.status(409).json({ error: "El sku ya existe (debe ser único)" });

    res.status(500).json({ error: "Error al actualizar producto" });
  }
});

/** DELETE /products/:id */
app.delete("/products/:id", async (req, res) => {
  try {
    const id = toInt(req.params.id);
    if (!id) return res.status(400).json({ error: "id inválido" });

    await prisma.product.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error("DELETE /products/:id ERROR:", error);

    if (error?.code === "P2025") return res.status(404).json({ error: "Producto no encontrado" });
    res.status(500).json({ error: "Error al eliminar producto" });
  }
});

/** =========================================================
 * ORDERS (CRUD COMPLETO) + RELACIONES CON ITEMS
 * ========================================================= */

/** GET /orders */
app.get("/orders", async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { id: "asc" },
      include: {
        user: { select: { id: true, email: true, name: true } },
        items: { include: { product: true } },
      },
    });

    res.json(orders);
  } catch (error) {
    console.error("GET /orders ERROR:", error);
    res.status(500).json({ error: "Error al obtener órdenes" });
  }
});

/** GET /orders/:id */
app.get("/orders/:id", async (req, res) => {
  try {
    const id = toInt(req.params.id);
    if (!id) return res.status(400).json({ error: "id inválido" });

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true } },
        items: { include: { product: true } },
      },
    });

    if (!order) return res.status(404).json({ error: "Orden no encontrada" });
    res.json(order);
  } catch (error) {
    console.error("GET /orders/:id ERROR:", error);
    res.status(500).json({ error: "Error al obtener orden" });
  }
});

/** POST /orders
 * body: { userId: 1, items: [{productId, quantity}, ...] }
 * unitPrice se calcula desde Product.price
 */
app.post("/orders", async (req, res) => {
  try {
    console.log("POST /orders BODY:", req.body);

    const { userId, items } = req.body;

    if (!Number.isInteger(userId))
      return res.status(400).json({ error: "userId es requerido y debe ser integer" });

    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ error: "items debe ser un array con al menos 1 elemento" });

    for (const it of items) {
      if (!Number.isInteger(it.productId))
        return res.status(400).json({ error: "Cada item debe tener productId integer" });
      if (!Number.isInteger(it.quantity) || it.quantity <= 0)
        return res.status(400).json({ error: "Cada item debe tener quantity integer > 0" });
    }

    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, price: true },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ error: "Uno o más productId no existen" });
    }

    const priceMap = new Map(products.map((p) => [p.id, p.price]));

    const created = await prisma.order.create({
      data: {
        userId,
        status: "PENDING",
        items: {
          create: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitPrice: priceMap.get(i.productId),
          })),
        },
      },
      include: {
        user: { select: { id: true, email: true, name: true } },
        items: { include: { product: true } },
      },
    });

    res.status(201).json(created);
  } catch (error) {
    console.error("POST /orders ERROR:", error);

    if (error?.code === "P2003") {
      return res.status(400).json({ error: "userId inválido (no existe) o relación inválida" });
    }

    res.status(500).json({
      error: "Error interno al crear orden",
      details: error.message,
    });
  }
});

/** PATCH /orders/:id (status) */
app.patch("/orders/:id", async (req, res) => {
  try {
    const id = toInt(req.params.id);
    if (!id) return res.status(400).json({ error: "id inválido" });

    const { status } = req.body;
    if (!status || typeof status !== "string") {
      return res.status(400).json({ error: "status es requerido y debe ser string" });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, email: true, name: true } },
        items: { include: { product: true } },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("PATCH /orders/:id ERROR:", error);

    if (error?.code === "P2025") return res.status(404).json({ error: "Orden no encontrada" });
    res.status(500).json({ error: "Error al actualizar orden" });
  }
});

/** DELETE /orders/:id */
app.delete("/orders/:id", async (req, res) => {
  try {
    const id = toInt(req.params.id);
    if (!id) return res.status(400).json({ error: "id inválido" });

    await prisma.$transaction([
      prisma.orderItem.deleteMany({ where: { orderId: id } }),
      prisma.order.delete({ where: { id } }),
    ]);

    res.status(204).send();
  } catch (error) {
    console.error("DELETE /orders/:id ERROR:", error);

    if (error?.code === "P2025") return res.status(404).json({ error: "Orden no encontrada" });
    res.status(500).json({ error: "Error al eliminar orden" });
  }
});

/** Cierre limpio Prisma */
process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
