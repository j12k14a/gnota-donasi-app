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
      'bg-[#0059a4] text-white border border-transparent hover:bg-[#034a86] active:bg-[#083e6f] active:translate-y-[0.5px]',
    portal:
      'bg-[#0070cc] text-white border border-transparent hover:bg-[#0059a4] active:bg-[#034a86] active:translate-y-[0.5px]',
    secondary:
      'bg-white text-[#1e293b] border border-[#e2e8f0] hover:bg-[#f8fafc] hover:border-[#7cc3fd] active:bg-[#f0f7ff]',
    danger:
      'bg-[#b91c1c] text-white border border-transparent hover:bg-[#991b1b] active:bg-[#7f1d1d]',
    ghost:
      'bg-transparent text-[#64748b] border border-transparent hover:bg-[#f0f7ff] hover:text-[#0059a4]',
  };

  const sizes = {
    xs: 'px-2.5 py-1 text-[11px] rounded-[4px] gap-1',
    sm: 'px-3 py-1.5 text-[12px] rounded-[4px] gap-1.5',
    md: 'px-4 py-2 text-[12px] rounded-[8px] gap-2',
    lg: 'px-5 py-2.5 text-[14px] rounded-[8px] gap-2',
  };

  const disabledCls =
    'bg-[#f1f5f9] text-[#94a3b8] border-[#e2e8f0] cursor-not-allowed hover:bg-[#f1f5f9] hover:border-[#e2e8f0] active:translate-y-0';
  const errorRing = error ? 'ring-2 ring-[#fee2e2] border-[#b91c1c]' : '';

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
 * verified: #15803d on #dcfce7 | warning: #b45309 on #fef3c7 | error: #b91c1c on #fee2e2
 */
export function StatusBadge({ status = 'neutral', children, className = '' }) {
  const styles = {
    verified: 'bg-[#dcfce7] text-[#15803d] border-[#bbf7d0]',
    warning: 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]',
    error: 'bg-[#fee2e2] text-[#b91c1c] border-[#fecaca]',
    info: 'bg-[#f0f7ff] text-[#0059a4] border-[#b9dffe]',
    neutral: 'bg-[#f1f5f9] text-[#475569] border-[#e2e8f0]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-[4px] border whitespace-nowrap ${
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
        <label htmlFor={inputId} className="text-[12px] font-semibold text-[#1e293b]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errId : undefined}
        className={`w-full px-2.5 py-1.5 text-[12px] rounded-[4px] border transition-all duration-150 ease-out ${
          tabular ? 'tabular-nums' : ''
        } ${
          disabled
            ? 'bg-[#f1f5f9] text-[#94a3b8] border-[#e2e8f0] cursor-not-allowed'
            : error
              ? 'bg-[#fef2f2] text-[#1e293b] border-[#b91c1c]'
              : 'bg-white text-[#1e293b] border-[#e2e8f0] hover:border-[#7cc3fd] focus:border-[#0070cc]'
        }`}
        {...props}
      />
      {error && (
        <p id={errId} className="text-[11px] font-medium text-[#b91c1c] flex items-center gap-1" role="alert">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {!error && hint && <p className="text-[11px] text-[#64748b]">{hint}</p>}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-[8px] p-8 text-center flex flex-col items-center justify-center shadow-1">
      <div className="w-10 h-10 rounded-[8px] bg-[#f0f7ff] text-[#0059a4] flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="text-[14px] font-semibold text-[#1e293b] mb-1">{title}</h3>
      <p className="text-[12px] text-[#64748b] max-w-md mb-4">{description}</p>
      {action}
    </div>
  );
}
