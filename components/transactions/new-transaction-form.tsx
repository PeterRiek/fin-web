"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { ExpenseForm } from "./expense-form";
import { IncomeForm } from "./income-form";
import { TransferForm } from "./transfer-form";

type Tab = "expense" | "income" | "transfer";
const TABS: Tab[] = ["expense", "income", "transfer"];

export function NewTransactionForm({
  spaceId,
  onDone,
}: {
  spaceId: number;
  onDone: () => void;
}) {
  const [tab, setTab] = useState<Tab>("expense");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex rounded-sm bg-secondary/20 p-1">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-sm py-2 text-sm font-medium capitalize transition-colors",
              tab === t ? "bg-background text-primary shadow-sm" : "text-text/60"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "expense" && <ExpenseForm spaceId={spaceId} onDone={onDone} />}
      {tab === "income" && <IncomeForm spaceId={spaceId} onDone={onDone} />}
      {tab === "transfer" && <TransferForm spaceId={spaceId} onDone={onDone} />}
    </div>
  );
}
