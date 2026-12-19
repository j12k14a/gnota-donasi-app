import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { STAFF_ROLES } from '../../config/featureFlags';
import { GnotaButton, GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { ShieldCheck, KeyRound, Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';

/**
 * Gerbang Login Staf & Verifikasi 2FA (PRD FR-39)
 * Ditampilkan saat sesi staf dikunci / logout.
 */
export default function StaffAuthGate({ children }) {
  const { staffSession, loginStaff, verify2faStaff, navigateTo } = useApp();
  const [email, setEmail] = useState(staffSession.user?.email || 'operasional@gn-ota.or.id');
  const [password, setPassword] = useState('gnota-demo-2026');
  const [role, setRole] = useState(staffSession.role || 'SUPER_ADMIN');
  const [otp, setOtp] = useState('123456');

  if (staffSession.loggedIn && staffSession.twoFactorVerified) {
    return children;
  }

  const step = !staffSession.loggedIn ? 1 : 2;

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    loginStaff({ email, role });
  };

  const handle2faSubmit = (e) => {
    e.preventDefault();
    verify2faStaff(otp);
  };

  return (
    <div className="min-h-[100dvh] bg-[#F6F5F0] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E6E2D8] rounded-[14px] shadow-2 overflow-hidden">
        <div className="h-[3px] w-full flex">
          <div className="flex-1 bg-[#0E4172]" />
          <div className="w-16 bg-[#C68B16]" />
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="./logo-gnota.png"
                alt="Logo Yayasan GNOTA"
                className="w-10 h-10 rounded-full object-cover bg-white border border-[#DFDBD0]"
              />
              <div>
                <div className="font-editorial text-[18px] font-semibold text-[#1C1917] leading-tight">
                  Portal Internal GNOTA
                </div>
                <div className="text-[11.5px] text-[#78716C]">
                  Autentikasi Staf &amp; Verifikasi 2FA
                </div>
              </div>
            </div>
            <StatusBadge status="info">
              <Lock className="w-3 h-3" /> {step === 1 ? 'Login' : '2FA OTP'}
            </StatusBadge>
          </div>

          {step === 1 ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <GnotaInput
                label="Email Resmi Staf"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <GnotaInput
                label="Kata Sandi"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div>
                <label className="block text-[12px] font-semibold text-[#1C1917] mb-1">
                  Peran Staf (Simulasi RBAC)
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 text-[12.5px] font-semibold border border-[#DFDBD0] rounded-[6px] bg-white text-[#1C1917]"
                >
                  {STAFF_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#78716C] mt-1">
                  {STAFF_ROLES.find((r) => r.id === role)?.desc}
                </p>
              </div>

              <GnotaButton type="submit" variant="primary" size="md" className="w-full">
                <KeyRound className="w-4 h-4" /> Masuk &amp; Lanjut ke 2FA
              </GnotaButton>
            </form>
          ) : (
            <form onSubmit={handle2faSubmit} className="space-y-4">
              <div className="p-3.5 rounded-[8px] bg-[#EEF4FA] border border-[#C6DAEC] text-[#0E4172] text-[12px] space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Verifikasi Dua Langkah (2FA)
                </div>
                <p className="text-[11.5px]">
                  Masukkan 6 digit kode OTP dari aplikasi Authenticator / Email untuk akun{' '}
                  <strong>{staffSession.user?.email}</strong>. (Demo OTP: <code className="font-mono font-bold">123456</code>)
                </p>
              </div>

              <GnotaInput
                label="Kode OTP 6 Digit"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                tabular
                required
              />

              <GnotaButton type="submit" variant="primary" size="md" className="w-full">
                <CheckCircle2 className="w-4 h-4" /> Verifikasi &amp; Buka Dashboard
              </GnotaButton>
            </form>
          )}

          <div className="pt-3 border-t border-[#ECE8DF] flex items-center justify-between text-[11.5px]">
            <button
              type="button"
              onClick={() => navigateTo('public')}
              className="inline-flex items-center gap-1 font-semibold text-[#57534E] hover:text-[#0E4172]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Portal Publik
            </button>
            <span className="text-[#A8A29E] font-mono">UU PDP Compliant</span>
          </div>
        </div>
      </div>
    </div>
  );
}
