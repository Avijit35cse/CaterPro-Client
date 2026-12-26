import type { ReactNode } from "react";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
};

type DataTableProps<T> = {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  caption?: string;
  empty?: ReactNode;
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  empty,
}: DataTableProps<T>) {
  return (
    <div className="surface-card overflow-hidden">
      <div
        role="region"
        aria-label={caption ? `${caption} table` : "Scrollable data table"}
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C87553]"
      >
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          {caption && (
            <caption className="border-b border-[#E2E6DF] bg-[#FAFBF8] px-5 py-3 text-left text-xs font-medium text-[#66716A]">
              {caption}
            </caption>
          )}
          <thead>
            <tr className="border-b border-[#E2E6DF] bg-[#FAFBF8]">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[#66716A] sm:px-5 ${column.className ?? ""}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-10 text-center text-sm text-[#66716A]"
                >
                  <span role="status">{empty ?? "No records to display."}</span>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className="border-b border-[#E2E6DF]/80 transition-colors last:border-b-0 hover:bg-[#FAFBF8]"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 py-3.5 align-top text-[#252923] sm:px-5 ${column.className ?? ""}`}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
