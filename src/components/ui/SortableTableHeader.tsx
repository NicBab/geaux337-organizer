import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/class-names";
import { nextTableSort, type TableSort } from "@/lib/table-sort";

export function SortableTableHeader({
  column,
  title,
  sort,
  onSort,
  className,
}: {
  column: string;
  title: string;
  sort: TableSort | null;
  onSort: (sort: TableSort) => void;
  className?: string;
}) {
  const direction = sort?.column === column ? sort.direction : null;
  const Icon =
    direction === "asc"
      ? ArrowUp
      : direction === "desc"
        ? ArrowDown
        : ArrowUpDown;
  return (
    <th
      scope="col"
      aria-sort={
        direction === "asc"
          ? "ascending"
          : direction === "desc"
            ? "descending"
            : "none"
      }
      className={cn("px-4 py-3 font-medium", className)}
    >
      <button
        type="button"
        className="inline-flex items-center gap-1 whitespace-nowrap rounded text-inherit hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={() => onSort(nextTableSort(sort, column))}
        title={`Sort ${title} ${direction === "asc" ? "descending" : "ascending"}`}
      >
        {title}
        <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      </button>
    </th>
  );
}
