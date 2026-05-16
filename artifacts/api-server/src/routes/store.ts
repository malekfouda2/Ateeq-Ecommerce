import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { count, eq } from "drizzle-orm";
import { GetStoreSummaryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/store/summary", async (_req, res): Promise<void> => {
  const [{ totalProducts }] = await db
    .select({ totalProducts: count() })
    .from(productsTable);

  const [{ totalCategories }] = await db
    .select({ totalCategories: count() })
    .from(categoriesTable);

  const [{ featuredCount }] = await db
    .select({ featuredCount: count() })
    .from(productsTable)
    .where(eq(productsTable.featured, true));

  const summary = {
    totalProducts: Number(totalProducts),
    totalCategories: Number(totalCategories),
    featuredCount: Number(featuredCount),
    tagline: "Curated Egyptian Heritage Objects",
    taglineAr: "تحف وموروث مصري مختار بعناية",
  };

  res.json(GetStoreSummaryResponse.parse(summary));
});

export default router;
