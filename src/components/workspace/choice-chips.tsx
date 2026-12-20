import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * A group of checkboxes styled as tappable chips. Real <input type=checkbox>
 * elements underneath, so the form posts every selected value and keyboard /
 * screen-reader support comes for free.
 */
export function ChoiceChips({
  name,
  legend,
  options,
  defaultValues,
  error,
  className,
}: {
  name: string;
  legend: string;
  options: { value: string; label: string; icon?: LucideIcon }[];
  defaultValues: string[];
  error?: string;
  className?: string;
}) {
  return (
    <fieldset className={className} aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input type="checkbox" name={name} value={o.value} defaultChecked={defaultValues.includes(o.value)} className="peer sr-only" />
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[13px] font-medium text-bark-700 transition-colors",
                "hover:border-bark-700/40 peer-checked:border-sage-500 peer-checked:bg-sage-50 peer-checked:text-sage-800",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-sun-400/70",
                "[&_.tick]:hidden peer-checked:[&_.tick]:block peer-checked:[&_.icon]:hidden",
              )}
            >
              {o.icon && <o.icon className="icon size-3.5" aria-hidden />}
              <Check className="tick size-3.5" aria-hidden />
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1.5 text-[13px] text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
