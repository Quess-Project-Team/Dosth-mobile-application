import type { CategoryTask } from '../types/customer';

export const resolveTaskSelection = (
  previousSelections: number[],
  activeTasks: CategoryTask[],
  requestedTaskId: string | undefined,
  shouldApplyInitialTask: boolean
): number[] => {
  const taskId = Number(requestedTaskId);
  const hasRequestedParam = requestedTaskId !== undefined;
  const isRequestedValid =
    Number.isSafeInteger(taskId) &&
    taskId > 0 &&
    activeTasks.some((task) => task.id === taskId);

  if (hasRequestedParam) {
    return isRequestedValid ? [taskId] : [];
  }

  const validSelections = previousSelections.filter((id) =>
    activeTasks.some((task) => task.id === id)
  );
  if (validSelections.length > 0 && !shouldApplyInitialTask) {
    return [validSelections[0]];
  }

  return [];
};