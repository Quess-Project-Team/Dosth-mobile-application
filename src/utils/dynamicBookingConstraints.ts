import type {
  BookingNumericConstraint,
} from '../types/dynamicBooking';

const EPSILON = 0.00000001;

export const isValidNumericConstraint = (
  constraint: BookingNumericConstraint
): boolean => {
  const {
    minimum,
    maximum,
    step,
    defaultValue,
    unitLabel,
  } = constraint;

  if (
    !Number.isFinite(minimum) ||
    !Number.isFinite(maximum) ||
    !Number.isFinite(step) ||
    !Number.isFinite(defaultValue) ||
    minimum < 0 ||
    maximum < minimum ||
    step <= 0 ||
    defaultValue < minimum ||
    defaultValue > maximum ||
    typeof unitLabel !== 'string' ||
    !unitLabel.trim()
  ) {
    return false;
  }

  const steps = (defaultValue - minimum) / step;
  const totalSteps = (maximum - minimum) / step;

  return (
    Number.isSafeInteger(Math.round(steps)) &&
    Number.isSafeInteger(Math.round(totalSteps)) &&
    Math.abs(steps - Math.round(steps)) < EPSILON &&
    Math.abs(totalSteps - Math.round(totalSteps)) < EPSILON
  );
};

export const isValidNumericValue = (
  value: number,
  constraint: BookingNumericConstraint
): boolean => {
  if (
    !isValidNumericConstraint(constraint) ||
    !Number.isFinite(value) ||
    value < constraint.minimum ||
    value > constraint.maximum
  ) {
    return false;
  }

  const steps =
    (value - constraint.minimum) / constraint.step;

  return Math.abs(steps - Math.round(steps)) < EPSILON;
};

export const changeNumericValue = (
  current: number,
  direction: -1 | 1,
  constraint: BookingNumericConstraint
): number | null => {
  if (!isValidNumericConstraint(constraint)) {
    return null;
  }

  const value = isValidNumericValue(current, constraint)
    ? current
    : constraint.defaultValue;

  const currentStep = Math.round(
    (value - constraint.minimum) / constraint.step
  );

  const maximumStep = Math.round(
    (constraint.maximum - constraint.minimum) /
      constraint.step
  );

  const nextStep = Math.min(
    maximumStep,
    Math.max(0, currentStep + direction)
  );

  const nextValue = Number(
    (
      constraint.minimum +
      nextStep * constraint.step
    ).toPrecision(15)
  );

  return isValidNumericValue(nextValue, constraint)
    ? nextValue
    : null;
};