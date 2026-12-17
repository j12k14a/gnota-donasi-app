import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { GnotaButton, StatusBadge } from './GnotaPrimitives';
import { X, AlertTriangle, ArrowLeft, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Universal 2-Step Modal Wrapper (Create, Edit & Final Confirmation)
 * - Portal rendered to document.body (Refinement #1)
 * - Stack-aware Tab focus trap & Esc handler via isPaused (Refinement #1)
 * - Dirty-state exit guard banner (Refinement #2)
 */
export default function GnotaFormModal({
  isOpen,
  mode = 'create', // 'create' | 'edit'
  title,
  subtitle,
  isDirty = false,
  isPaused = false, // true when a nested sub-modal is open on top
  canProceedToStep2 = true,
  validationBanner = null,
  impactSummary = null,
  diffRows = [],
  onClose,
  onConfirmSave,
  maxWidthClass = 'max-w-4xl',
  children,
}) {
  const [step, setStep] = useState(1);
  const [sopChecked, setSopChecked] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      setStep(1);
      setSopChecked(false);
      setExitConfirmOpen(false);
      setTimeout(() => {
        const focusables = modalRef.current?.querySelectorAll(FOCUSABLE_SELECTOR);
        if (focusables && focusables.length > 0) {
          focusables[0].focus();
        }
      }, 20);
    } else if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
      previousFocusRef.current.focus();
    }
  }, [isOpen]);

  const requestClose = () => {
    if (isDirty) {
      setExitConfirmOpen(true);
    } else {
      onClose();
    }
  };

  useEffect(() => {
    if (!isOpen || isPaused) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (exitConfirmOpen) {
          setExitConfirmOpen(false);
        } else {
          requestClose();
        }
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(modalRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isPaused) {
          requestClose();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gnota-modal-title"
        className={`bg-white border border-[#E6E2D8] rounded-[12px] shadow-2 w-full ${maxWidthClass} max-h-[92dvh] flex flex-col overflow-hidden transition-all duration-150`}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#E6E2D8] flex items-start justify-between gap-4 bg-[#FAF8F3]">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {mode === 'edit' ? (
                <StatusBadge status="warning">MODE EDIT DATA</StatusBadge>
              ) : (
                <StatusBadge status="info">INPUT DATA BARU</StatusBadge>
              )}
              <span className="text-[11px] font-semibold text-[#57534E] tabular-nums">
                Tahap {step} dari 2 · {step === 1 ? 'Pengisian & Validasi SOP' : 'Konfirmasi Terakhir Sebelum Simpan'}
              </span>
            </div>
            <h2 id="gnota-modal-title" className="text-[15px] sm:text-[16px] font-bold text-[#1C1917] truncate">
              {title}
            </h2>
            {subtitle && <p className="text-[12px] text-[#57534E]">{subtitle}</p>}
          </div>

          <button
            type="button"
            onClick={requestClose}
            aria-label="Tutup formulir"
            className="p-1.5 rounded-[6px] text-[#57534E] hover:bg-[#ECE8DF] hover:text-[#1C1917] transition-colors duration-150"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dirty-State Exit Guard Banner */}
        {exitConfirmOpen && (
          <div
            role="alert"
            className="px-4 sm:px-6 py-3 bg-[#FDF6E9] border-b border-[#EED3A7] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#9A5B13]"
          >
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Ada perubahan belum disimpan. Yakin ingin menutup formulir?</span>
            </div>
            <div className="flex items-center gap-2">
              <GnotaButton size="xs" variant="secondary" onClick={() => setExitConfirmOpen(false)}>
                Lanjut Mengisi
              </GnotaButton>
              <GnotaButton size="xs" variant="danger" onClick={onClose}>
                Tutup &amp; Buang Perubahan
              </GnotaButton>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 text-[12px]">
          {step === 1 ? (
            <>
              {validationBanner}
              {children}
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-3 rounded-[8px] bg-[#EEF4FA] border border-[#C6DAEC] text-[#0E4172] flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Konfirmasi Terakhir Sebelum Simpan — Periksa dampak anggaran 5 kantong &amp; jejak perubahan di bawah ini.
                </span>
              </div>

              {/* Financial & Quota Impact Summary */}
              {impactSummary && (
                <div className="bg-[#FAF8F3] border border-[#E6E2D8] rounded-[8px] p-4 space-y-2">
                  <div className="text-[12px] font-bold text-[#1C1917] border-b border-[#E6E2D8] pb-1.5">
                    Ringkasan Dampak Kuota &amp; Keuangan (5 Kantong Dana)
                  </div>
                  {impactSummary}
                </div>
              )}

              {/* Before vs. After Change Diff Table (Edit Mode) */}
              {mode === 'edit' && (
                <div className="bg-white border border-[#E6E2D8] rounded-[8px] overflow-hidden">
                  <div className="px-4 py-2.5 bg-[#FAF8F3] border-b border-[#E6E2D8] text-[12px] font-bold text-[#1C1917]">
                    Tabel Perbandingan Perubahan (Before vs. After Audit Diff)
                  </div>
                  {diffRows.length === 0 ? (
                    <div className="p-4 text-[12px] text-[#57534E]">
                      Tidak ada perubahan nilai field dibandingkan data awal.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[12px]">
                        <thead>
                          <tr className="border-b border-[#E6E2D8] text-[#57534E] bg-[#FAF8F3]">
                            <th className="py-2 px-3 font-semibold">Nama Field</th>
                            <th className="py-2 px-3 font-semibold">Nilai Lama (Before)</th>
                            <th className="py-2 px-3 font-semibold">Nilai Baru (After)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECE8DF] tabular-nums">
                          {diffRows.map((d) => (
                            <tr key={d.key}>
                              <td className="py-2 px-3 font-semibold text-[#1C1917]">{d.label}</td>
                              <td className="py-2 px-3 text-[#57534E]">{d.oldValue}</td>
                              <td className="py-2 px-3 font-semibold text-[#166534]">{d.newValue}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Mandatory SOP Compliance Checkbox */}
              <label className="flex items-start gap-2.5 p-3.5 rounded-[8px] bg-[#FAF8F3] border border-[#E6E2D8] cursor-pointer hover:border-[#0E4172]/50 transition-colors duration-150">
                <input
                  type="checkbox"
                  checked={sopChecked}
                  onChange={(e) => setSopChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#0E4172]"
                />
                <span className="text-[12px] font-semibold text-[#1C1917] leading-relaxed">
                  Saya menyatakan data input/perubahan dan dokumen fisik pendukung telah diverifikasi sesuai SOP Yayasan GNOTA.
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#E6E2D8] bg-[#FAF8F3] flex items-center justify-between gap-3">
          {step === 1 ? (
            <>
              <GnotaButton variant="secondary" size="md" onClick={requestClose}>
                Batal
              </GnotaButton>
              <GnotaButton
                variant="primary"
                size="md"
                disabled={!canProceedToStep2}
                onClick={() => {
                  setSopChecked(false);
                  setStep(2);
                }}
              >
                <span>Lanjut ke Konfirmasi Akhir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </GnotaButton>
            </>
          ) : (
            <>
              <GnotaButton variant="secondary" size="md" onClick={() => setStep(1)}>
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali Edit Form</span>
              </GnotaButton>
              <GnotaButton
                variant="primary"
                size="md"
                disabled={!sopChecked}
                onClick={() => onConfirmSave()}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Simpan &amp; Kunci Data</span>
              </GnotaButton>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Reusable Stack-Aware Nested Sub-Modal (rendered via createPortal)
 */
export function NestedRowModal({ isOpen, title, onClose, onSave, children }) {
  const subRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-[60] bg-[#1C1917]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={subRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-white border border-[#E6E2D8] rounded-[12px] shadow-2 max-w-lg w-full p-5 space-y-4 text-[12px]"
      >
        <div className="flex items-center justify-between border-b border-[#E6E2D8] pb-3">
          <h3 className="text-[14px] font-bold text-[#1C1917]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup sub-modal"
            className="p-1 text-[#57534E] hover:bg-[#F2EFE8] rounded-[6px]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">{children}</div>
        <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E2D8]">
          <GnotaButton variant="secondary" size="sm" onClick={onClose}>
            Batal
          </GnotaButton>
          <GnotaButton variant="primary" size="sm" onClick={onSave}>
            Simpan Baris
          </GnotaButton>
        </div>
      </div>
    </div>,
    document.body
  );
}
