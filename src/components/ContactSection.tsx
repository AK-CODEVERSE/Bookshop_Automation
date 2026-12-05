import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MapPin, Phone, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ContactSection: React.FC = () => {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState('Rare Book Acquisition');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setSubmitted(true);
    showToast('Your curatorial inquiry has been received by the head archivist.');
  };

  return (
    <section id="contact" className="py-20 bg-amber-50/20 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-850 relative transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 text-xs font-mono border border-amber-400/30 dark:border-amber-400/20 font-medium shadow-sm">
            <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Kolkata Boi Para &amp; Curatorial Archives</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white">
            Connect with Our Curators
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            Stationed in the heart of Kolkata’s legendary Boi Para on College Street.
            Have inquiries regarding rare Bengali &amp; English first editions, academic syllabus collections, or private estate cataloging?
            Our College Street archivists are at your service.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left info cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-xs shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                  Alexandria Vault — Kolkata
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-800 dark:text-amber-300 font-mono text-[10px] font-bold">
                  Boi Para Landmark
                </span>
              </div>

              <div className="space-y-3 text-slate-700 dark:text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block">Main Book Guild &amp; Vault</strong>
                    <span>14/1A College Street, Boi Para (Opp. Indian Coffee House)</span>
                    <span className="block text-slate-500 dark:text-slate-400">College Square, Kolkata, West Bengal 700073, India</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block">Browsing &amp; Reading Room Hours (IST)</strong>
                    <span>Monday – Saturday: 10:00 AM – 8:30 PM</span>
                    <span className="block text-slate-500">Sunday: 12:00 PM – 6:00 PM</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block">College Street Desk &amp; POS Registrar</strong>
                    <span>+91 (33) 2241-2665 (Landline)</span>
                    <span className="block text-slate-500">Mobile / WhatsApp: +91 98301 23456</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block">Curators &amp; Procurement Inquiries</strong>
                    <span>curators.kolkata@alexandriabooks.in</span>
                    <span className="block text-slate-500">kolkata.vault@alexandriabooks.in</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Rare book advice box */}
            <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-slate-900/60 border border-amber-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2 shadow-sm dark:shadow-none">
              <span className="font-mono text-[10px] text-amber-800 dark:text-amber-400 uppercase tracking-wider block font-bold">
                Kolkata Reader Tip
              </span>
              <p>
                Looking for an out-of-print classic, Presidency syllabus edition, or rare title? Use our 
                direct <strong className="text-slate-900 dark:text-slate-200 font-semibold">Customer Demand Request</strong> pipeline to connect straight to College Street publishers and distributors.
              </p>
            </div>
          </div>

          {/* Right contact form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 shadow-sm dark:shadow-none">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-serif font-bold text-xl text-slate-900 dark:text-white">Inquiry Dispatched</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                  Thank you, <strong className="text-slate-900 dark:text-white">{name}</strong>. A staff archivist will reply to{' '}
                  <strong className="text-slate-900 dark:text-white">{email}</strong> within one business cycle.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samuel Bennett"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none shadow-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="s.bennett@institution.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Subject of Inquiry
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white outline-none focus:border-amber-500 dark:focus:border-amber-400 cursor-pointer shadow-sm"
                  >
                    <option value="Rare Book Acquisition">Rare Book Acquisition &amp; First Editions</option>
                    <option value="University Course Packs">University Syllabus &amp; Course Bundles</option>
                    <option value="Distributor Wholesale">Publisher &amp; Distributor Supply Partnership</option>
                    <option value="General Store Inquiries">General Store Inquiries &amp; Events</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Your Message / Volume Requirements *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide details about the editions, quantities, or archival requests..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none resize-none shadow-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Transmit Inquiry to Alexandria Curators</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
