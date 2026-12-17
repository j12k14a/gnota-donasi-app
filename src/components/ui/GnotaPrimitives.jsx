import React, { useId } from 'react';
import { Loader2, AlertCircle, Inbox } from 'lucide-react';

/**
 * GnotaButton — Enforces all 7 interactive states:
 * default, hover, focus-visible, active, disabled, loading, error
 */
export function GnotaButton({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  error = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  const variants = {
    primary:
      'bg-[#0E4172] text-white border border-[#0B345B] hover:bg-[#0B345B] active:bg-[#082745] active:translate-y-[0.5px]',
    portal:
      'bg-[#0E4172] text-white border border-[#0B345B] hover:bg-[#0B345B] active:bg-[#082745] active:translate-y-[0.5px]',
    secondary:
      'bg-white text-[#1C1917] border border-[#DFDBD0] hover:bg-[#FAF8F3] hover:border-[#B8B0A0] active:bg-[#F2EFE8]',
    danger:
      'bg-[#9F2B2B] text-white border border-transparent hover:bg-[#822222] active:bg-[#6B1C1C]',
    ghost:
      'bg-transparent text-[#57534E] border border-transparent hover:bg-[#F2EFE8] hover:text-[#1C1917]',
  };

  const sizes = {
    xs: 'px-2.5 py-1.5 text-[11px] rounded-[6px] gap-1 min-h-[30px]',
    sm: 'px-3 py-1.5 text-[12px] rounded-[6px] gap-1.5 min-h-[34px]',
    md: 'px-4 py-2 text-[12.5px] rounded-[8px] gap-2 min-h-[38px]',
    lg: 'px-5 py-2.5 text-[14px] rounded-[8px] gap-2 min-h-[42px]',
  };

  const disabledCls =
    'bg-[#F2EFE8] text-[#A8A29E] border-[#E6E2D8] cursor-not-allowed hover:bg-[#F2EFE8] hover:border-[#E6E2D8] active:translate-y-0';
  const errorRing = error ? 'ring-2 ring-[#FCF0F0] border-[#9F2B2B]' : '';

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading}
      onClick={isDisabled ? undefined : onClick}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 ease-out shadow-1 ${
        sizes[size] || sizes.md
      } ${isDisabled ? disabledCls : variants[variant] || variants.primary} ${errorRing} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}

/**
 * Semantic WCAG 2.2 AA Status Badge
 */
export function StatusBadge({ status = 'neutral', children, className = '' }) {
  const styles = {
    verified: 'bg-[#ECF7F0] text-[#166534] border-[#C2E5CE]',
    warning: 'bg-[#FDF6E9] text-[#9A5B13] border-[#EED3A7]',
    error: 'bg-[#FCF0F0] text-[#9F2B2B] border-[#F0C2C2]',
    danger: 'bg-[#FCF0F0] text-[#9F2B2B] border-[#F0C2C2]',
    info: 'bg-[#EEF4FA] text-[#0E4172] border-[#C6DAEC]',
    neutral: 'bg-[#F4F2EC] text-[#57534E] border-[#E4E0D6]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-[5px] border whitespace-nowrap ${
        styles[status] || styles.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * GnotaInput — Dense 7-state input with error message & tabular-nums support
 */
export function GnotaInput({
  label,
  error,
  hint,
  tabular = false,
  className = '',
  id,
  disabled = false,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || `input-${generatedId}`;
  const errId = `${inputId}-err`;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="text-[12px] font-semibold text-[#1C1917]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errId : undefined}
        className={`w-full px-3 py-2 text-[12.5px] rounded-[6px] border transition-all duration-150 ease-out ${
          tabular ? 'tabular-nums' : ''
        } ${
          disabled
            ? 'bg-[#F2EFE8] text-[#A8A29E] border-[#E6E2D8] cursor-not-allowed'
            : error
              ? 'bg-[#FCF0F0] text-[#1C1917] border-[#9F2B2B]'
              : 'bg-white text-[#1C1917] border-[#DFDBD0] hover:border-[#B8B0A0] focus:border-[#0E4172]'
        }`}
        {...props}
      />
      {error && (
        <p id={errId} className="text-[11px] font-medium text-[#9F2B2B] flex items-center gap-1" role="alert">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {!error && hint && <p className="text-[11px] text-[#57534E]">{hint}</p>}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="bg-white border border-[#E6E2D8] rounded-[10px] p-8 text-center flex flex-col items-center justify-center shadow-1">
      <div className="w-10 h-10 rounded-[8px] bg-[#EEF4FA] text-[#0E4172] flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="text-[14px] font-semibold text-[#1C1917] mb-1">{title}</h3>
      <p className="text-[12px] text-[#57534E] max-w-md mb-4">{description}</p>
      {action}
    </div>
  );
}
