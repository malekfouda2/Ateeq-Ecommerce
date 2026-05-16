import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, cartsTable, cartItemsTable, productsTable } from "@workspace/db";
import {
  CreateOrderBody,
  GetOrderParams,
  GetOrderResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildOrderResponse(orderId: number) {
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, orderId));

  if (!order) return null;

  const items = await db
    .select()
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, orderId));

  return {
    id: order.id,
    status: order.status,
    items: items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      productNameAr: i.productNameAr ?? null,
      quantity: i.quantity,
      price: parseFloat(i.price as unknown as string),
      imageUrl: i.imageUrl ?? null,
    })),
    subtotal: parseFloat(order.subtotal as unknown as string),
    shippingCost: order.shippingCost ? parseFloat(order.shippingCost as unknown as string) : null,
    total: parseFloat(order.total as unknown as string),
    currency: order.currency,
    customerName: order.customerName,
    customerNameAr: order.customerNameAr ?? null,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail ?? null,
    shippingAddress: order.shippingAddress as {
      street: string;
      apartment?: string | null;
      district?: string | null;
      city: string;
      governorate: string;
      postalCode?: string | null;
    },
    notes: order.notes ?? null,
    createdAt: order.createdAt.toISOString(),
  };
}

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const {
    sessionId,
    customerName,
    customerNameAr,
    customerPhone,
    customerEmail,
    shippingAddress,
    notes,
    paymentMethod,
  } = parsed.data;

  const [cart] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.sessionId, sessionId));

  if (!cart) {
    res.status(400).json({ error: "Cart not found" });
    return;
  }

  const cartItems = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.cartId, cart.id));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const itemsWithProducts = await Promise.all(
    cartItems.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId));
      return { item, product };
    })
  );

  const subtotal = itemsWithProducts.reduce(
    (sum, { item }) => sum + parseFloat(item.price as unknown as string) * item.quantity,
    0
  );
  const shippingCost = 0;
  const total = subtotal + shippingCost;

  const [order] = await db
    .insert(ordersTable)
    .values({
      status: "pending",
      subtotal: subtotal.toFixed(2),
      shippingCost: shippingCost.toFixed(2),
      total: total.toFixed(2),
      currency: "EGP",
      customerName,
      customerNameAr: customerNameAr ?? null,
      customerPhone,
      customerEmail: customerEmail ?? null,
      shippingAddress,
      notes: notes ?? null,
      paymentMethod,
    })
    .returning();

  await Promise.all(
    itemsWithProducts.map(({ item, product }) =>
      db.insert(orderItemsTable).values({
        orderId: order.id,
        productId: item.productId,
        productName: product?.name ?? "Unknown",
        productNameAr: product?.nameAr ?? null,
        quantity: item.quantity,
        price: item.price,
        imageUrl: product?.images?.[0] ?? null,
      })
    )
  );

  // Clear the cart after order
  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));

  const orderResponse = await buildOrderResponse(order.id);
  res.status(201).json(GetOrderResponse.parse(orderResponse));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const orderResponse = await buildOrderResponse(params.data.id);
  if (!orderResponse) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(GetOrderResponse.parse(orderResponse));
});

export default router;
