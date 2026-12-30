const LEGACY_CATERMANGER_NAME = "CaterManger";
const CORRECT_CATERMANAGER_NAME = "CaterPro CaterManager";

/**
 * Corrects only the known legacy business-name value on package detail
 * surfaces. Other business or manager names pass through unchanged.
 */
export function normalizeCaterManagerBusinessName(value: string): string {
  return value.trim() === LEGACY_CATERMANGER_NAME
    ? CORRECT_CATERMANAGER_NAME
    : value;
}
