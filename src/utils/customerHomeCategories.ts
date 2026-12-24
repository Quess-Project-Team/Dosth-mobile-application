import type { ServiceCategory } from '../types/customer';

export interface PartitionedHomeCategories {
  heroCategory: ServiceCategory | null;
  gridCategories: ServiceCategory[];
}

export function partitionCustomerHomeCategories(
  categories: readonly ServiceCategory[]
): PartitionedHomeCategories {
  const seenIds = new Set<number>();
  const uniqueCategories: ServiceCategory[] = [];

  for (const category of categories) {
    if (!seenIds.has(category.id)) {
      seenIds.add(category.id);
      uniqueCategories.push(category);
    }
  }

  const heroCategory =
    uniqueCategories.find((c) => c.name.toLowerCase().includes('clean')) ?? null;

  const gridCategories = heroCategory
    ? uniqueCategories.filter((c) => c.id !== heroCategory.id)
    : uniqueCategories;

  return { heroCategory, gridCategories };
}
