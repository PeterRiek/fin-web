type ValidationErrorItem = {
  loc?: (string | number)[];
  msg?: string;
};

function formatDetail(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item: ValidationErrorItem) =>
        item?.msg ? item.msg : typeof item === "string" ? item : JSON.stringify(item)
      )
      .join("; ");
  }
  if (detail && typeof detail === "object") return JSON.stringify(detail);
  return "Something went wrong.";
}

/** Normalized error for every non-2xx response from the fin API. */
export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, detail: unknown) {
    super(formatDetail(detail));
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }

  /** Field-level messages from a 422, keyed by the field name (last entry in `loc`). */
  fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.detail)) return {};
    const out: Record<string, string> = {};
    for (const item of this.detail as ValidationErrorItem[]) {
      const field = item?.loc?.at(-1);
      if (typeof field === "string" && item.msg) out[field] = item.msg;
    }
    return out;
  }
}
