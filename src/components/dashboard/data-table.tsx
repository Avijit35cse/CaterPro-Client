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
        className="dashboard-table-scroll overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F3AE58]"
      >
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          {caption && (
            <caption className="border-b border-[#DBD4C2] bg-[#F8F1E5] px-5 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#675A4A]">
              {caption}
            </caption>
          )}
          <thead>
            <tr className="border-b border-[#DBD4C2] bg-[#F8F1E5]">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-3.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#675A4A] sm:px-5 ${column.className ?? ""}`}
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
                  className="px-5 py-10 text-center text-sm text-[#675A4A]"
                >
                  <span role="status">{empty ?? "No records to display."}</span>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className="border-b border-[#DBD4C2]/75 transition-colors last:border-b-0 hover:bg-[#FBF4E9]"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 py-4 align-top text-[#442E13] sm:px-5 ${column.className ?? ""}`}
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
