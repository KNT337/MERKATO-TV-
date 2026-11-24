import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export const ContactPage: React.FC = () => {
  const { lang, siteSettings } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Product Question');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      if (res.ok) {
        setSent(true);
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } finally {
      setSending(false);
    }
  };

  const faqs = [
    {
      q: lang === 'am' ? 'በቲቪ የታየውን ምርት በQR ኮድ እንዴት መግዛት እችላለሁ?' : 'How do I buy a product shown on Merkato TV using a QR code?',
      a: lang === 'am'
        ? 'የስልክዎን ካሜራ በቴሌቪዥኑ ስክሪን ላይ ወደሚታየው QR ኮድ ያቅርቡ። የሚወጣውን ሊንክ ሲነኩ ቀጥታ ወደ ምርቱ ገጽ ይወስድዎታል።'
        : 'Open your Android or iPhone camera and point it at the QR code on the television screen. Tap the link that appears to open that exact product page and complete checkout.',
    },
    {
      q: lang === 'am' ? 'መለያ ሳልከፍት ማዘዝ እችላለሁ?' : 'Can I place an order without creating an account?',
      a: lang === 'am'
        ? 'አዎ። በግዢ ወቅት ስምዎን፣ ስልክዎን እና የመላኪያ አድራሻዎን በማስገባት በቀጥታ ማዘዝ ይችላሉ።'
        : 'Yes. Guest checkout is supported—simply enter your name, phone number, and Ethiopian delivery address at checkout.',
    },
    {
      q: lang === 'am' ? 'ትዕዛዜ የት እንደደረሰ እንዴት አውቃለሁ?' : 'How can I track my order status?',
      a: lang === 'am'
        ? 'የትዕዛዝ መከታተያ ገጽ ላይ የትዕዛዝ ቁጥርዎን እና ስልክ ቁጥርዎን በማስገባት መከታተል ይችላሉ።'
        : 'Visit the Track Order page and enter both your Order Number and Checkout Phone Number to view live status updates.',
    },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="pb-5 border-b border-[#E8EBF0] dark:border-[#243850]">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
          {t(lang, 'navContact')} & {t(lang, 'customerSupport')}
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1">
          {lang === 'am'
            ? 'በስልክ፣ በዋትስአፕ ወይም በመልዕክት ቅጽ የደንበኞች አገልግሎት ቡድናችንን ያግኙ።'
            : 'Reach our customer support desk by phone, WhatsApp, email, or the inquiry form below.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editable Contact Information */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#F7941D] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#6B7280] dark:text-[#94A3B8]">
                  {lang === 'am' ? 'የደንበኞች አገልግሎት ስልክ' : 'Customer Service Hotlines'}
                </div>
                <div className="flex flex-wrap gap-2 mt-1 tabular-nums">
                  {(siteSettings?.business_phone || '0949 69 88 88, 0949 70 88 88, 0949 71 88 88, 0949 72 88 88')
                    .split(',')
                    .map((raw) => raw.trim())
                    .filter(Boolean)
                    .map((num) => (
                      <a
                        key={num}
                        href={`tel:${num.replace(/\s+/g, '')}`}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#16263A] border border-[#E8EBF0] dark:border-[#243850] text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] hover:text-[#E87500] dark:hover:text-[#FFA238] transition-colors whitespace-nowrap"
                      >
                        {num}
                      </a>
                    ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-[#F7941D] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#6B7280] dark:text-[#94A3B8]">WhatsApp Order Support</div>
                <div className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] tabular-nums">
                  {siteSettings?.whatsapp_number || '+251 949 69 88 88'}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#F7941D] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#6B7280] dark:text-[#94A3B8]">Email</div>
                <div className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">{siteSettings?.email}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#F7941D] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#6B7280] dark:text-[#94A3B8]">Business Address</div>
                <div className="text-sm font-medium text-[#172D45] dark:text-[#F1F5F9]">
                  {lang === 'am' ? siteSettings?.address_am : siteSettings?.address_en}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#F7941D] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-[#6B7280] dark:text-[#94A3B8]">Business Hours</div>
                <div className="text-sm font-medium text-[#172D45] dark:text-[#F1F5F9]">
                  {lang === 'am' ? siteSettings?.hours_am : siteSettings?.hours_en}
                </div>
              </div>
            </div>
          </div>

          <div id="delivery" className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'deliveryInfo')}</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] leading-relaxed">
              Delivery fees are calculated transparently by Ethiopian region and city at checkout.
            </p>
          </div>

          <div id="returns" className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'returnPolicy')}</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] leading-relaxed">
              Customers may inspect delivered items upon arrival and contact customer support for eligible returns or defective item exchanges.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9] mb-4">
            {lang === 'am' ? 'መልዕክት ይላኩልን' : 'Send Us a Message'}
          </h2>
          {sent ? (
            <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <p className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">Your message has been received.</p>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">Our customer support team will respond shortly.</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 px-4 py-2 rounded-lg bg-[#172D45] dark:bg-[#19324E] text-white text-xs font-semibold cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Topic</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] text-sm bg-white dark:bg-[#0D1826] text-[#202633] dark:text-[#F1F5F9]"
                  >
                    <option>Product Question</option>
                    <option>Delivery Support</option>
                    <option>Returns & Complaints</option>
                    <option>TV Program Inquiry</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="px-6 py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* FAQs & Policies */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#172D45] dark:text-[#F1F5F9]">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {faqs.map((f, i) => (
            <div key={i} className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5">
              <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">{f.q}</h3>
              <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-2 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="privacy" className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E8EBF0] dark:border-[#243850]">
        <div>
          <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'privacyPolicy')}</h2>
          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1 leading-relaxed">
            Customer phone numbers and Ethiopian delivery addresses are used strictly to process orders, coordinate delivery, and provide order tracking verification.
          </p>
        </div>
        <div id="terms">
          <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'termsConditions')}</h2>
          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1 leading-relaxed">
            All prices are listed in Ethiopian Birr (ETB). Product availability and promotional dates are managed by Merkato TV Shopping.
          </p>
        </div>
      </section>
    </main>
  );
};
