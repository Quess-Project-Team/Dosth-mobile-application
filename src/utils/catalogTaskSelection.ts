import type { CategoryTask } from '../types/customer';

export const resolveTaskSelection = (
  previousSelections: number[],
  activeTasks: CategoryTask[],
  requestedTaskId: string | undefined,
  shouldApplyInitialTask: boolean
): number[] => {
  const validSelections = previousSelections.filter((id) =>
    activeTasks.some((task) => task.id === id)
  );

  const taskId = Number(requestedTaskId);

  if (
    shouldApplyInitialTask &&
    validSelections.length === 0 &&
    Number.isSafeInteger(taskId) &&
    taskId > 0 &&
    activeTasks.some((task) => task.id === taskId)
  ) {
    return [taskId];
  }

  return validSelections;
};