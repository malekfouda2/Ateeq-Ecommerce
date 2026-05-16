import { Router, type IRouter } from "express";
import { eq, like, and, ilike } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  ListProductsResponse,
  GetProductParams,
  GetProductResponse,
  GetRelatedProductsParams,
  GetRelatedProductsResponse,
  GetFeaturedProductsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { category, featured, search, limit, offset } = parsed.data;

  let query = db.select().from(productsTable).$dynamic();

  const conditions = [];
  if (category) conditions.push(eq(productsTable.category, category));
  if (featured !== undefined) conditions.push(eq(productsTable.featured, featured));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));

  if (conditions.length > 0) query = query.where(and(...conditions));
  if (limit) query = query.limit(limit);
  if (offset) query = query.offset(offset);

  const products = await query.orderBy(productsTable.createdAt);
  const formatted = products.map((p) => ({
    ...p,
    price: parseFloat(p.price as unknown as string),
    stockQty: p.stockQty ?? null,
    categoryId: p.categoryId ?? null,
    era: p.era ?? null,
    origin: p.origin ?? null,
    condition: p.condition ?? null,
    dimensions: p.dimensions ?? null,
    material: p.material ?? null,
    description: p.description ?? null,
    descriptionAr: p.descriptionAr ?? null,
  }));
  res.json(ListProductsResponse.parse(formatted));
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.featured, true))
    .limit(8);

  const formatted = products.map((p) => ({
    ...p,
    price: parseFloat(p.price as unknown as string),
    stockQty: p.stockQty ?? null,
    categoryId: p.categoryId ?? null,
    era: p.era ?? null,
    origin: p.origin ?? null,
    condition: p.condition ?? null,
    dimensions: p.dimensions ?? null,
    material: p.material ?? null,
    description: p.description ?? null,
    descriptionAr: p.descriptionAr ?? null,
  }));
  res.json(GetFeaturedProductsResponse.parse(formatted));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const formatted = {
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
  };
  res.json(GetProductResponse.parse(formatted));
});

router.get("/products/:id/related", async (req, res): Promise<void> => {
  const params = GetRelatedProductsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const related = await db
    .select()
    .from(productsTable)
    .where(and(eq(productsTable.category, product.category)))
    .limit(4);

  const filtered = related.filter((p) => p.id !== params.data.id);
  const formatted = filtered.map((p) => ({
    ...p,
    price: parseFloat(p.price as unknown as string),
    stockQty: p.stockQty ?? null,
    categoryId: p.categoryId ?? null,
    era: p.era ?? null,
    origin: p.origin ?? null,
    condition: p.condition ?? null,
    dimensions: p.dimensions ?? null,
    material: p.material ?? null,
    description: p.description ?? null,
    descriptionAr: p.descriptionAr ?? null,
  }));
  res.json(GetRelatedProductsResponse.parse(formatted));
});

export default router;
