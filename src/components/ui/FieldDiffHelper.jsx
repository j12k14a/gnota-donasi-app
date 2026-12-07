import React from 'react';
import { formatRupiah } from '../../utils/gnotaMath';

/**
 * Inline "Diubah" badge when a Step 1 field differs from its original snapshot
 */
export function ModifiedTag({ visible }) {
  if (!visible) return null;
  return (
    <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold rounded-[4px] bg-[#fef3c7] text-[#b45309] border border-[#fde68a]">
      Diubah
    </span>
  );
}

/**
 * Summarize nested array diffs (e.g., Form A-1 students, Payroll employees)
 */
export function summarizeArrayDiff(origArr = [], currArr = [], { unitAmount = 0, itemNoun = 'baris' } = {}) {
  const origMap = new Map(origArr.map((item) => [item.id, item]));
  const currMap = new Map(currArr.map((item) => [item.id, item]));

  let added = 0;
  let removed = 0;
  let modified = 0;

  currArr.forEach((item) => {
    const prev = origMap.get(item.id);
    if (!prev) added += 1;
    else if (JSON.stringify(prev) !== JSON.stringify(item)) modified += 1;
  });
  origArr.forEach((item) => {
    if (!currMap.has(item.id)) removed += 1;
  });

  if (added === 0 && removed === 0 && modified === 0) return null;

  const parts = [];
  if (added > 0) parts.push(`+${added} ditambah`);
  if (removed > 0) parts.push(`-${removed} dihapus`);
  if (modified > 0) parts.push(`${modified} diubah`);

  const origTotal = unitAmount ? ` (${formatRupiah(origArr.length * unitAmount)})` : '';
  const currTotal = unitAmount ? ` (${formatRupiah(currArr.length * unitAmount)})` : '';

  return {
    before: `${origArr.length} ${itemNoun}${origTotal}`,
    after: `${currArr.length} ${itemNoun}${currTotal} [${parts.join(', ')}]`,
  };
}

/**
 * Array-Aware Field Diff Generator for Step 2 & Immutable Audit Log (Refinement #4)
 */
export function computeFieldDiffs(original = {}, current = {}, fieldSpecs = []) {
  const diffs = [];

  fieldSpecs.forEach((spec) => {
    const { key, label, type = 'text', unitAmount = 0, itemNoun = 'baris' } = spec;
    const oldVal = original?.[key];
    const newVal = current?.[key];

    if (type === 'array') {
      const summary = summarizeArrayDiff(oldVal || [], newVal || [], { unitAmount, itemNoun });
      if (summary) {
        diffs.push({ key, label, oldValue: summary.before, newValue: summary.after });
      }
      return;
    }

    if (String(oldVal ?? '') !== String(newVal ?? '')) {
      const fmt = (v) => {
        if (v === null || v === undefined || v === '') return '—';
        if (type === 'currency') return formatRupiah(v);
        if (type === 'boolean') return v ? 'Ya' : 'Tidak';
        return String(v);
      };
      diffs.push({
        key,
        label,
        oldValue: fmt(oldVal),
        newValue: fmt(newVal),
      });
    }
  });

  return diffs;
}
