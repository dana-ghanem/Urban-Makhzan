"use client";

import type { Condition, Governorate, Period, SiteType } from "@/types/content";
import type { Dictionary } from "@/lib/i18n/en";
import { conditionColor } from "@/components/ui/ConditionBadge";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export type FilterState = {
  q: string;
  types: SiteType[];
  conditions: Condition[];
  governorate: Governorate | "";
  period: Period | "";
};

export const emptyFilters: FilterState = { q: "", types: [], conditions: [], governorate: "", period: "" };

export const activeFilterCount = (f: FilterState) => f.types.length + f.conditions.length + (f.governorate ? 1 : 0) + (f.period ? 1 : 0);

type Props = {
  t: Dictionary;
  value: FilterState;
  onChange: (f: FilterState) => void;
  typeCounts: Partial<Record<SiteType, number>>;
  conditionCounts: Partial<Record<Condition, number>>;
};

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function Filters({ t, value, onChange, typeCounts, conditionCounts }: Props) {
  const types = Object.keys(t.labels.type) as SiteType[];
  const conditions = Object.keys(t.labels.condition) as Condition[];

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="eyebrow mb-3 text-faint">{t.map.type}</legend>
        <div className="grid grid-cols-1 gap-0.5 xs:grid-cols-2 lg:grid-cols-1">
          {types.map((ty) => (
            <Check
              key={ty}
              checked={value.types.includes(ty)}
              onChange={() => onChange({ ...value, types: toggle(value.types, ty) })}
              label={t.labels.type[ty]}
              count={typeCounts[ty] ?? 0}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="eyebrow mb-3 text-faint">{t.map.condition}</legend>
        <div className="grid grid-cols-1 gap-0.5 xs:grid-cols-2 lg:grid-cols-1">
          {conditions.map((c) => (
            <Check
              key={c}
              checked={value.conditions.includes(c)}
              onChange={() => onChange({ ...value, conditions: toggle(value.conditions, c) })}
              label={t.labels.condition[c]}
              count={conditionCounts[c] ?? 0}
              dot={conditionColor[c]}
            />
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 xs:grid-cols-2 lg:grid-cols-1">
        <Select
          label={t.map.location}
          value={value.governorate}
          onChange={(v) => onChange({ ...value, governorate: v as Governorate | "" })}
          options={[["", t.map.allLocations], ...(Object.entries(t.labels.governorate) as [string, string][])]}
        />
        <Select
          label={t.map.period}
          value={value.period}
          onChange={(v) => onChange({ ...value, period: v as Period | "" })}
          options={[["", t.map.allPeriods], ...(Object.entries(t.labels.period) as [string, string][])]}
        />
      </div>
    </div>
  );
}

function Check({ checked, onChange, label, count, dot }: { checked: boolean; onChange: () => void; label: string; count: number; dot?: string }) {
  return (
    <label className={cn("group flex min-h-10 cursor-pointer items-center gap-3 py-1.5 text-[0.9375rem]", count === 0 && !checked && "opacity-45")}>
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={cn(
          "grid size-[18px] shrink-0 place-items-center border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-olive",
          checked ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper group-hover:border-ink",
        )}
        aria-hidden
      >
        {checked && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="m2.5 6.2 2.3 2.3 4.7-5" />
          </svg>
        )}
      </span>
      {dot && <span className="size-2.5 shrink-0 rounded-full" style={{ background: dot }} aria-hidden />}
      <span className="flex-1">{label}</span>
      <span className="text-xs tabular-nums text-faint">{count}</span>
    </label>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block">
      <span className="eyebrow mb-2 block text-faint">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none border border-line-strong bg-paper pe-10 ps-3 text-[0.9375rem] outline-none transition-colors hover:border-ink focus:border-ink"
        >
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <ChevronDownIcon size={16} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted" />
      </span>
    </label>
  );
}
