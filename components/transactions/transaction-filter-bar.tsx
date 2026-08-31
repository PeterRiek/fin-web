"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  TRANSACTION_SORT_OPTIONS,
  type TransactionFilters,
  type TransactionTypeFilter,
} from "@/lib/domain/transaction";

export function TransactionFilterBar({
  filters,
  onChange,
  categories,
}: {
  filters: TransactionFilters;
  onChange: (filters: TransactionFilters) => void;
  categories: string[];
}) {
  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
        />
        <Input
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search transactions…"
          className="pl-9"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Select
          value={filters.type}
          onChange={(e) =>
            onChange({ ...filters, type: e.target.value as TransactionTypeFilter })
          }
          className="min-w-[8.5rem] flex-1 basis-36"
          aria-label="Filter by type"
        >
          <option value="all">All types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
          <option value="transfer">Transfer</option>
        </Select>
        <Select
          value={filters.category ?? ""}
          onChange={(e) => onChange({ ...filters, category: e.target.value || null })}
          className="min-w-[8.5rem] flex-1 basis-36"
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Select>
        <Select
          value={filters.sort}
          onChange={(e) =>
            onChange({ ...filters, sort: e.target.value as TransactionFilters["sort"] })
          }
          className="min-w-[8.5rem] flex-1 basis-36"
          aria-label="Sort transactions"
        >
          {TRANSACTION_SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
