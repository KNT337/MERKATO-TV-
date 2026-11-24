import { QrCode, ShieldCheck, Tv } from 'lucide-react';
import React from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export const AboutPage: React.FC = () => {
  const { lang, navigate } = useStore();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[#E87500] dark:text-[#FFA238]">
            መርካቶ ቲቪ ገበያ · Merkato TV Shopping
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#172D45] dark:text-[#F1F5F9] leading-tight">
            {lang === 'am'
              ? 'የኢትዮጵያን ቴሌቪዥን እና ኦንላይን ግብይት በአንድ ላይ የሚያገናኝ መድረክ'
              : 'Connecting Ethiopian Television Viewers Directly to Modern Retail'}
          </h1>
          <p className="text-base text-[#202633] dark:text-[#DCE4EE] leading-relaxed">
            {lang === 'am'
              ? 'መርካቶ ቲቪ ገበያ ደንበኞች ምርቶችን በቀጥታ የቴሌቪዥን ስርጭት ተመልክተው፣ አጠቃቀማቸውን ተረድተው፣ በስክሪኑ ላይ የሚታየውን QR ኮድ በስልካቸው ስካን በማድረግ በቀጥታ እንዲገዙ የተዘጋጀ የቴሌቪዥን እና የኦንላይን ግብይት አገልግሎት ነው።'
              : 'Merkato TV Shopping is an Ethiopian television-broadcast home shopping and e-commerce platform. Inspired by international television retail networks and built specifically for Ethiopia, we let viewers watch honest product demonstrations on TV, scan on-screen QR codes, and complete orders smoothly in Ethiopian Birr.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/live-tv')}
              className="px-5 py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
            >
              {t(lang, 'watchLiveTv')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-5 py-3 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-[#172D45] dark:text-[#F1F5F9] text-sm font-semibold hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
            >
              {t(lang, 'navShop')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 aspect-[16/10] rounded-2xl overflow-hidden border border-[#E8EBF0] dark:border-[#243850]">
          <SafeImage
            src="/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg"
            alt="Merkato TV Shopping Studio Showcase"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-2">
          <Tv className="w-6 h-6 text-[#F7941D]" />
          <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'ራዕያችን' : 'Our Vision'}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] leading-relaxed">
            {lang === 'am'
              ? 'በኢትዮጵያ ውስጥ በቴሌቪዥን እና በዲጂታል መንገድ የታመነ፣ ግልጽ እና ምቹ የቤት ለቤት ግብይት ተሞክሮ መገንባት።'
              : 'To become Ethiopia’s most trusted television and online home shopping experience—making product discovery transparent, visual, and accessible across every region.'}
          </p>
        </div>

        <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-2">
          <QrCode className="w-6 h-6 text-[#F7941D]" />
          <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'ተልዕኳችን' : 'Our Mission'}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] leading-relaxed">
            {lang === 'am'
              ? 'ጥራት ያላቸውን የቤት፣ የወጥ ቤት እና የኤሌክትሮኒክስ ምርቶችን በቀጥታ ስርጭት በማሳየትና በQR ኮድ በማገናኘት የግዢ ሂደቱን ቀላል ማድረግ።'
              : 'To bridge television broadcasting and mobile e-commerce through unique product QR codes, clear Ethiopian Birr pricing, and responsive local customer support.'}
          </p>
        </div>

        <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#F7941D]" />
          <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'የግብይት ተሞክሯችን' : 'Our Shopping Concept'}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] leading-relaxed">
            {lang === 'am'
              ? 'ከማዘዝዎ በፊት ምርቱን በተግባር በቴሌቪዥን ያዩታል፤ በስልክዎ QR ኮዱን ስካን አድርገው ትክክለኛውን ምርት ያገኛሉ።'
              : 'Instead of guessing from static thumbnails, viewers see live product demonstrations on TV and scan directly to the exact product page on Android or iPhone.'}
          </p>
        </div>
      </section>
    </main>
  );
};
