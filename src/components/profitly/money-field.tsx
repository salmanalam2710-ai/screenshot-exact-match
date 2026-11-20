import { useId } from "react";
import { cn } from "@/lib/utils";

export function MoneyField({
  label,
  value,
  onChange,
  suffix,
  prefix = "£",
  hint,
  placeholder = "0.00",
  className,
  size = "default",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string | undefined;
  prefix?: string | null;
  hint?: string | undefined;
  placeholder?: string | undefined;
  className?: string | undefined;
  size?: "default" | "lg";
}) {
  const id = useId();
  const invalid = value !== "" && (!Number.isFinite(Number(value)) || Number(value) < 0);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div
        className={cn(
          "flex items-center rounded-lg border bg-surface transition-colors focus-within:border-primary",
          invalid ? "border-loss" : "border-input",
          size === "lg" ? "h-12" : "h-11",
        )}
      >
        {prefix && <span className="pl-3 font-mono text-sm text-muted-foreground">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          aria-describedby={hint || invalid ? `${id}-hint` : undefined}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
          className={cn(
            "tabular h-full w-full min-w-0 bg-transparent px-2 font-mono text-foreground outline-none placeholder:text-muted-foreground/50",
            size === "lg" ? "text-lg" : "text-sm",
          )}
        />
        {suffix && <span className="pr-3 font-mono text-sm text-muted-foreground">{suffix}</span>}
      </div>
      {(hint || invalid) && (
        <p id={`${id}-hint`} className={cn("text-[11px]", invalid ? "text-loss" : "text-muted-foreground")}>
          {invalid ? "Enter a positive number" : hint}
        </p>
      )}
    </div>
  );
}
