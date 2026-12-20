import type { ReactNode } from "react";
import { NativeSelect, Input } from "@/components/ui/input";

/* Small building blocks for GET filter forms (work without JavaScript). */

export function FilterGroup({ label, htmlFor, children, hint }: { label: ReactNode; htmlFor: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

export function SelectFilter({
  id,
  name,
  value,
  placeholder,
  options,
}: {
  id: string;
  name: string;
  value?: string;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  return (
    <NativeSelect id={id} name={name} defaultValue={value ?? ""}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </NativeSelect>
  );
}

export function AmountWithUnit({
  id,
  name,
  unitName,
  value,
  unit,
  placeholder,
  unitPlaceholder,
  units,
}: {
  id: string;
  name: string;
  unitName: string;
  value?: number;
  unit?: string;
  placeholder: string;
  unitPlaceholder: string;
  units: { value: string; label: string }[];
}) {
  return (
    <div className="grid grid-cols-[1fr_110px] gap-2">
      <Input id={id} name={name} type="number" min={0} step="any" inputMode="decimal" defaultValue={value ?? ""} placeholder={placeholder} />
      <NativeSelect name={unitName} defaultValue={unit ?? ""} aria-label={unitPlaceholder}>
        <option value="">{unitPlaceholder}</option>
        {units.map((u) => (
          <option key={u.value} value={u.value}>
            {u.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
