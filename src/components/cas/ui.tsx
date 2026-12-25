import { Plus, Trash2 } from "lucide-react";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-xs leading-relaxed text-muted">{hint}</span> : null}
    </label>
  );
}

const control =
  "min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none transition focus:border-primary";

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={className ? `${control} ${className}` : control} />;
}

export function Area({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={className ? `${control} min-h-24 resize-y ${className}` : `${control} min-h-24 resize-y`} />;
}

export function SelectInput({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={className ? `${control} ${className}` : control} />;
}

export function Callout({ tone, title, children }: { tone: "info" | "good" | "warn" | "bad"; title?: string; children: ReactNode }) {
  const toneClass = {
    info: "border-line bg-chip text-ink",
    good: "border-good bg-good-bg text-good",
    warn: "border-warn bg-warn-bg text-warn",
    bad: "border-bad bg-bad-bg text-bad",
  }[tone];
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm leading-relaxed ${toneClass}`}>
      {title ? <p className="mb-1 font-semibold">{title}</p> : null}
      <div className={tone === "info" ? "text-ink" : ""}>{children}</div>
    </div>
  );
}

export interface Column<T> {
  key: keyof T & string;
  label: string;
  type?: "text" | "number" | "date" | "select" | "check";
  options?: string[];
  wide?: boolean;
}

export function RowTable<T extends { id: string }>({
  rows,
  columns,
  onChange,
  onAdd,
  addLabel,
}: {
  rows: T[];
  columns: Column<T>[];
  onChange: (rows: T[]) => void;
  onAdd: () => void;
  addLabel: string;
}) {
  const update = (id: string, key: string, value: string | boolean) => {
    onChange(rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)));
  };
  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="bg-chip text-xs font-semibold tracking-wide text-muted uppercase">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-2 py-2 font-semibold">
                  {column.label}
                </th>
              ))}
              <th className="w-12 px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-3 py-4 text-sm text-muted">
                  Nothing entered yet. Add a row only if you have something to claim.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  {columns.map((column) => (
                    <td key={column.key} className={`px-2 py-1.5 ${column.wide ? "min-w-56" : "min-w-28"}`}>
                      {column.type === "check" ? (
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          checked={Boolean(row[column.key])}
                          onChange={(event) => update(row.id, column.key, event.target.checked)}
                        />
                      ) : column.type === "select" ? (
                        <select
                          className="min-h-11 w-full rounded-md border border-line bg-surface px-2 text-sm"
                          value={String(row[column.key] ?? "")}
                          onChange={(event) => update(row.id, column.key, event.target.value)}
                        >
                          <option value="">Select</option>
                          {column.options?.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={column.type === "number" ? "number" : column.type === "date" ? "date" : "text"}
                          className="min-h-11 w-full rounded-md border border-line bg-surface px-2 text-sm"
                          value={String(row[column.key] ?? "")}
                          onChange={(event) => update(row.id, column.key, event.target.value)}
                        />
                      )}
                    </td>
                  ))}
                  <td className="px-2 py-1.5">
                    <button
                      type="button"
                      className="grid size-11 place-items-center rounded-md text-muted hover:bg-bad-bg hover:text-bad"
                      onClick={() => onChange(rows.filter((item) => item.id !== row.id))}
                      aria-label="Remove row"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-semibold text-primary"
      >
        <Plus className="size-4" />
        {addLabel}
      </button>
    </div>
  );
}
