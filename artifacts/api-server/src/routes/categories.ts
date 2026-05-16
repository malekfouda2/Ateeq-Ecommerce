import { Router, type IRouter } from "express";
import { db, categoriesTable } from "@workspace/db";
import { ListCategoriesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable);
  const formatted = categories.map((c) => ({
    ...c,
    description: c.description ?? null,
    productCount: c.productCount ?? null,
  }));
  res.json(ListCategoriesResponse.parse(formatted));
});

export default router;
