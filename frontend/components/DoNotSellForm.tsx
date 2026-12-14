'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function DoNotSellForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Privacy User',
          email: email.trim(),
          subject: 'CCPA Do Not Sell / Share Opt-Out Request',
          message: `Opt-out request submitted via /do-not-sell for ${email.trim()}.`,
        }),
      });
      if (res.ok) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('ani_do_not_sell_optout', 'true');
        }
        setStatus('done');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  if (status === 'done') {
    return (
      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-3 text-sm font-semibold">
        <CheckCircle2 size={18} className="shrink-0" />
        Your opt-out preference has been recorded and sent to our privacy desk.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">First Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full bg-[#121214] border border-[#2A2B30] text-white rounded-lg px-4 py-2 focus:border-[#ff4dd2] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full bg-[#121214] border border-[#2A2B30] text-white rounded-lg px-4 py-2 focus:border-[#ff4dd2] focus:outline-none"
        />
      </div>
      {status === 'error' && (
        <p className="text-xs text-rose-400">Could not submit right now. Please try again or email support.</p>
      )}
      <div className="pt-2">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="bg-[#ff4dd2] hover:opacity-90 disabled:opacity-50 text-[#050716] font-bold py-2.5 px-6 rounded-lg transition cursor-pointer"
        >
          {status === 'sending' ? 'Processing...' : 'Process Opt-Out Request'}
        </button>
      </div>
    </form>
  );
}
