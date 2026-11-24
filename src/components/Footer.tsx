import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import React from 'react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { getSafeExternalUrl } from '../utils/format';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { lang, navigate, siteSettings } = useStore();
  const pageContent = siteSettings?.page_content;
  const socials = siteSettings?.social_links;
  const socialEntries = [
    { label: 'Telegram', url: getSafeExternalUrl(socials?.telegram || '') },
    { label: 'Facebook', url: getSafeExternalUrl(socials?.facebook || '') },
    { label: 'TikTok', url: getSafeExternalUrl(socials?.tiktok || '') },
    { label: 'YouTube', url: getSafeExternalUrl(socials?.youtube || '') },
    { label: 'Instagram', url: getSafeExternalUrl(socials?.instagram || '') },
  ].filter((item) => Boolean(item.url));

  const tagline =
    lang === 'am'
      ? pageContent?.footer_tagline_am ||
        'መርካቶ ቲቪ ገበያ የኢትዮጵያ የቴሌቪዥን ግብይት እና የኦንላይን መገበያያ መድረክ ሲሆን ደንበኞችን በQR ኮድ እና በድረ-ገጽ በቀጥታ ያገናኛል።'
      : pageContent?.footer_tagline_en ||
        'Merkato TV Shopping connects Ethiopian television viewers directly to trusted retail products through live broadcast demonstrations and scannable QR codes.';

  return (
    <footer className="bg-[#172D45] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <BrandLogo logoDataUrl={siteSettings?.logo_data_url} variant="dark" />
          <p className="mt-4 text-sm text-white/80 leading-relaxed">{tagline}</p>
          {socialEntries.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {socialEntries.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded border border-white/15 bg-white/5 text-xs font-semibold text-white/90 hover:border-[#F7941D] hover:text-[#F7941D] transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#F7941D] uppercase tracking-wider mb-4">
            {lang === 'am' ? 'ፈጣን ሊንኮች' : 'Shopping & TV'}
          </h3>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <button type="button" onClick={() => navigate('/shop')} className="hover:text-[#F7941D]">
                {t(lang, 'navShop')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/live-tv')} className="hover:text-[#F7941D]">
                {t(lang, 'navLiveTv')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/deals')} className="hover:text-[#F7941D]">
                {t(lang, 'navDeals')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/categories')} className="hover:text-[#F7941D]">
                {t(lang, 'viewAllCategories')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/track-order')} className="hover:text-[#F7941D]">
                {t(lang, 'navTrackOrder')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#F7941D] uppercase tracking-wider mb-4">
            {t(lang, 'customerSupport')}
          </h3>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <button type="button" onClick={() => navigate('/about')} className="hover:text-[#F7941D]">
                {t(lang, 'aboutUs')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/contact#delivery')} className="hover:text-[#F7941D]">
                {t(lang, 'deliveryInfo')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/contact#returns')} className="hover:text-[#F7941D]">
                {t(lang, 'returnPolicy')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/contact#privacy')} className="hover:text-[#F7941D]">
                {t(lang, 'privacyPolicy')}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('/contact#terms')} className="hover:text-[#F7941D]">
                {t(lang, 'termsConditions')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#F7941D] uppercase tracking-wider mb-4">
            {t(lang, 'navContact')}
          </h3>
          <ul className="space-y-3 text-sm text-white/80">
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#F7941D] shrink-0 mt-0.5" />
              <div className="flex flex-wrap gap-x-2.5 gap-y-1 tabular-nums">
                {(siteSettings?.business_phone || '0949 69 88 88, 0949 70 88 88, 0949 71 88 88, 0949 72 88 88')
                  .split(',')
                  .map((raw) => raw.trim())
                  .filter(Boolean)
                  .map((num) => (
                    <a
                      key={num}
                      href={`tel:${num.replace(/\s+/g, '')}`}
                      className="hover:text-[#F7941D] transition-colors whitespace-nowrap"
                    >
                      {num}
                    </a>
                  ))}
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <MessageCircle className="w-4 h-4 text-[#F7941D] shrink-0 mt-0.5" />
              <span className="tabular-nums">WhatsApp: {siteSettings?.whatsapp_number || '+251 949 69 88 88'}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#F7941D] shrink-0 mt-0.5" />
              <span>{siteSettings?.email || 'support@merkatotv.et'}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#F7941D] shrink-0 mt-0.5" />
              <span>
                {lang === 'am'
                  ? siteSettings?.address_am || 'አዲስ አበባ፣ ኢትዮጵያ'
                  : siteSettings?.address_en || 'Addis Ababa, Ethiopia'}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
          <p>
            © {new Date().getFullYear()} መርካቶ ቲቪ ገበያ · Merkato TV Shopping.{' '}
            {lang === 'am' ? 'መብቱ በህግ የተጠበቀ ነው።' : 'All rights reserved.'}
          </p>
          <p>
            {lang === 'am'
              ? 'ዋጋዎች በኢትዮጵያ ብር (ETB) ቀርበዋል።'
              : 'All prices displayed in Ethiopian Birr (ETB).'}
          </p>
        </div>
      </div>
    </footer>
  );
};
