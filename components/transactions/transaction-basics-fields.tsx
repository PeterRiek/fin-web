import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { TransactionBasicsValues } from "@/lib/validation/transaction";
import { Input, Label, FieldError } from "@/components/ui/input";

/** Title/Amount/Date trio shared by every transaction form (expense, income, transfer). */
export function TransactionBasicsFields({
  idPrefix,
  register,
  errors,
}: {
  idPrefix: string;
  register: UseFormRegister<TransactionBasicsValues>;
  errors: FieldErrors<TransactionBasicsValues>;
}) {
  return (
    <>
      <div>
        <Label htmlFor={`${idPrefix}-title`}>Title</Label>
        <Input id={`${idPrefix}-title`} autoFocus {...register("title")} />
        <FieldError message={errors.title?.message} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor={`${idPrefix}-amount`}>Amount</Label>
          <Input
            id={`${idPrefix}-amount`}
            type="number"
            step="0.01"
            inputMode="decimal"
            {...register("amount", { valueAsNumber: true })}
          />
          <FieldError message={errors.amount?.message} />
        </div>
        <div>
          <Label htmlFor={`${idPrefix}-date`}>Date</Label>
          <Input id={`${idPrefix}-date`} type="date" {...register("date")} />
          <FieldError message={errors.date?.message} />
        </div>
      </div>
    </>
  );
}
