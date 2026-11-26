import React, { useState } from 'react';
import { ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';
import { mockUsers } from '../config/services';
import { Card, Button, Field } from './ui';

export default function LoginView({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const matchedUser = mockUsers.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );

    if (!matchedUser) {
      setError('Email atau kata sandi salah. Silakan periksa kredensial akun Anda.');
      return;
    }

    onLogin({
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
      nama_toko: matchedUser.nama_toko,
    });
  };

  const fillDemoAccount = (demoUser) => {
    setEmail(demoUser.email);
    setPassword(demoUser.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#ECEEFE] flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 shadow-[0_20px_50px_rgb(79,70,229,0.12)]">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-indigo-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-3 shadow-md shadow-indigo-500/30">
            U
          </div>
          <h1 className="text-xl font-bold text-slate-800">UMKM Connect</h1>
          <p className="text-xs text-slate-500 mt-1">
            Masuk dengan akun terdaftar (hak akses ditentukan oleh akun)
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-slate-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="login-email" label="Alamat Email">
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FD] border border-slate-100 text-slate-800 text-xs focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
                placeholder="owner@cleanshoes.com"
              />
            </div>
          </Field>

          <Field id="login-password" label="Kata Sandi">
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FD] border border-slate-100 text-slate-800 text-xs focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
                placeholder="••••••••"
              />
            </div>
          </Field>

          <Button type="submit" size="lg" className="w-full mt-2">
            Masuk ke Aplikasi <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-2">
            Akun Demo Tersedia (Klik untuk mengisi):
          </p>
          <div className="grid grid-cols-2 gap-2">
            {mockUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => fillDemoAccount(u)}
                className="p-2.5 rounded-xl bg-[#F8F9FD] hover:bg-indigo-50 text-left transition border border-slate-100"
              >
                <p className="text-xs font-bold text-slate-800 capitalize">
                  {u.name} ({u.role})
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{u.email}</p>
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
