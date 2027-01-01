export type TableSort = { column: string; direction: "asc" | "desc" };
export type SortValue = string | number | null | undefined;

export function nextTableSort(
  current: TableSort | null,
  column: string,
): TableSort {
  return {
    column,
    direction:
      current?.column === column && current.direction === "asc"
        ? "desc"
        : "asc",
  };
}

export function sortTableRows<T>(
  rows: T[],
  sort: TableSort | null,
  value?: (row: T) => SortValue,
): T[] {
  if (!sort || !value) return rows;
  return [...rows].sort((a, b) => {
    const left = value(a),
      right = value(b);
    const missing = (v: SortValue) =>
      v == null || v === "" || (typeof v === "number" && !Number.isFinite(v));
    if (missing(left)) return missing(right) ? 0 : 1;
    if (missing(right)) return -1;
    const result =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), "en-US", {
            numeric: true,
            sensitivity: "base",
          });
    return sort.direction === "asc" ? result : -result;
  });
}
