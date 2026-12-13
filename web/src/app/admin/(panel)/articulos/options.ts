import "server-only";

import { categoryLabels } from "@/data/cultura";
import { listPublicCatalog } from "@/lib/catalog";

/** Topics and published products to choose from in the article form. */
export async function formOptions() {
  return {
    topics: Object.entries(categoryLabels).map(([id, { label }]) => ({ id, label })),
    products: (await listPublicCatalog()).map(({ id, name }) => ({ id, name })),
  };
}
