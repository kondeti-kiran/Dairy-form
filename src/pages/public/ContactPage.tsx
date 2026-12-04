import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Morning Subscription');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmittedRef(`MT-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#1F8A4C]">Support & Cooperative Inquiries</p>
        <h1 className="mt-1.5 text-3xl sm:text-4xl font-semibold text-[#11382B] tracking-tight">
          Contact Milk Team
        </h1>
        <p className="mt-2 text-sm text-[#4A5E54]">
          Questions about morning delivery coverage, farm sourcing, or commercial café milk supply?
          Reach our operations desk below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E5DFD3] rounded-2xl p-6 sm:p-8">
          {submittedRef ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#F2F7F4] text-[#1F8A4C] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-[#11382B] font-sans">
                Inquiry Recorded ({submittedRef})
              </h2>
              <p className="text-sm text-[#4A5E54] max-w-md mx-auto">
                Thank you, {name}. This Phase 1 contact form captured your placeholder inquiry for{' '}
                <span className="font-medium text-[#11382B]">{topic}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setName('');
                  setEmail('');
                  setPhone('');
                  setMessage('');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#11382B] text-white text-sm font-medium hover:bg-[#0A221A] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {error && (
                <div
                  className="p-3.5 rounded-lg bg-[#FEF7F5] border border-[#F3D2CA] text-xs font-medium text-[#B91C1C]"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#11382B]">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Deshmukh"
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#11382B]">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@example.com"
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[#11382B]">
                    Phone Number (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-8910"
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-medium text-[#11382B]">
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] bg-white text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                  >
                    <option>Morning Subscription</option>
                    <option>Neighborhood Route Request</option>
                    <option>Wholesale Café Supply</option>
                    <option>Farm Cooperative Partnership</option>
                    <option>Quality Lab Question</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#11382B]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your neighborhood or question..."
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-[#D8D1C4] text-sm text-[#11382B] focus:outline-none focus:border-[#1F8A4C]"
                  required
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#1F8A4C] text-white text-sm font-medium hover:bg-[#176D3B] transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-semibold text-[#11382B] font-sans">
            Greenfield Creamery & Cold Hub
          </h2>
          <div className="space-y-4 text-sm text-[#4A5E54]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#1F8A4C] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#11382B]">Distribution Depot</p>
                <p>740 Creamery Way, Greenfield, CA 94112</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#0284C7] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#11382B]">Dispatch & Support Hours</p>
                <p className="tabular-nums">Daily Morning Drops: 05:30 AM – 07:30 AM</p>
                <p className="tabular-nums">Customer Desk: 06:00 AM – 04:00 PM</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#11382B] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#11382B]">Phone</p>
                <p className="tabular-nums">+1 (555) 412-8900</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#11382B] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#11382B]">Email</p>
                <p>care@milkteam.example</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
