import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartsTable, cartItemsTable, productsTable } from "@workspace/db";
import {
  GetCartQueryParams,
  GetCartResponse,
  AddToCartBody,
  AddToCartResponse,
  UpdateCartItemParams,
  UpdateCartItemBody,
  UpdateCartItemResponse,
  RemoveCartItemParams,
  RemoveCartItemResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildCartResponse(sessionId: string) {
  let [cart] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.sessionId, sessionId));

  if (!cart) {
    [cart] = await db
      .insert(cartsTable)
      .values({ sessionId })
      .returning();
  }

  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.cartId, cart.id));

  const itemsWithProducts = await Promise.all(
    items.map(async (item) => {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId));

      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price: parseFloat(item.price as unknown as string),
        product: product
          ? {
              ...product,
              price: parseFloat(product.price as unknown as string),
              stockQty: product.stockQty ?? null,
              categoryId: product.categoryId ?? null,
              era: product.era ?? null,
              origin: product.origin ?? null,
              condition: product.condition ?? null,
              dimensions: product.dimensions ?? null,
              material: product.material ?? null,
              description: product.description ?? null,
              descriptionAr: product.descriptionAr ?? null,
            }
          : undefined,
      };
    })
  );

  const subtotal = itemsWithProducts.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return {
    sessionId,
    items: itemsWithProducts,
    subtotal,
    currency: "EGP",
    itemCount: itemsWithProducts.reduce((sum, i) => sum + i.quantity, 0),
  };
}

router.get("/cart", async (req, res): Promise<void> => {
  const parsed = GetCartQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const cartData = await buildCartResponse(parsed.data.sessionId);
  res.json(GetCartResponse.parse(cartData));
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionId, productId, quantity } = parsed.data;

  let [cart] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.sessionId, sessionId));

  if (!cart) {
    [cart] = await db
      .insert(cartsTable)
      .values({ sessionId })
      .returning();
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(
      and(
        eq(cartItemsTable.cartId, cart.id),
        eq(cartItemsTable.productId, productId)
      )
    );

  if (existing) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({
      cartId: cart.id,
      productId,
      quantity,
      price: product.price,
    });
  }

  const cartData = await buildCartResponse(sessionId);
  res.json(AddToCartResponse.parse(cartData));
});

router.patch("/cart/item/:cartItemId", async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const bodyParsed = UpdateCartItemBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const [item] = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.id, params.data.cartItemId));

  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const [cart] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.id, item.cartId));

  if (!cart) {
    res.status(404).json({ error: "Cart not found" });
    return;
  }

  if (bodyParsed.data.quantity === 0) {
    await db
      .delete(cartItemsTable)
      .where(eq(cartItemsTable.id, params.data.cartItemId));
  } else {
    await db
      .update(cartItemsTable)
      .set({ quantity: bodyParsed.data.quantity })
      .where(eq(cartItemsTable.id, params.data.cartItemId));
  }

  const cartData = await buildCartResponse(cart.sessionId);
  res.json(UpdateCartItemResponse.parse(cartData));
});

router.delete("/cart/item/:cartItemId", async (req, res): Promise<void> => {
  const params = RemoveCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.id, params.data.cartItemId));

  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  const [cart] = await db
    .select()
    .from(cartsTable)
    .where(eq(cartsTable.id, item.cartId));

  if (!cart) {
    res.status(404).json({ error: "Cart not found" });
    return;
  }

  await db
    .delete(cartItemsTable)
    .where(eq(cartItemsTable.id, params.data.cartItemId));

  const cartData = await buildCartResponse(cart.sessionId);
  res.json(RemoveCartItemResponse.parse(cartData));
});

export default router;
