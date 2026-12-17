import type {
  ServiceCategory,
  CategoryTask,
} from '../types/customer';

type CatalogItem = {
  id: number;
  displayOrder?: number | null;
};

const compareDisplayOrder = (
  a: CatalogItem,
  b: CatalogItem
): number => {
  const orderA = a.displayOrder ?? 0;
  const orderB = b.displayOrder ?? 0;

  return orderA - orderB || a.id - b.id;
};

export const sortCategories = (
  categories: ServiceCategory[]
): ServiceCategory[] => {
  return [...categories].sort((a, b) => {
    const priorityA = a.name.toLowerCase().includes('emerg') ? 0 : 1;
    const priorityB = b.name.toLowerCase().includes('emerg') ? 0 : 1;

    return priorityA - priorityB || compareDisplayOrder(a, b);
  });
};

export const sortCategoryTasks = (
  tasks: CategoryTask[]
): CategoryTask[] => {
  return [...tasks].sort(compareDisplayOrder);
};

export const getActiveCategoryTasks = (
  tasks: CategoryTask[],
  categoryId: number
): CategoryTask[] => {
  return sortCategoryTasks(
    tasks.filter(
      (task) =>
        task.active &&
        task.categoryId === categoryId
    )
  );
};