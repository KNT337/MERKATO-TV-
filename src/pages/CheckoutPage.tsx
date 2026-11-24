import { AlertCircle, CheckCircle2, Lock, Truck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';
import { Order } from '../types';
import { formatETB, getProductTitle } from '../utils/format';

export const CheckoutPage: React.FC = () => {
  const {
    lang,
    cart,
    clearCart,
    siteSettings,
    customerUser,
    customerToken,
    navigate,
    refreshBootstrap,
  } = useStore();

  const activeZones = (siteSettings?.delivery_zones || []).filter((z) => z.active);
  const enabledProviders = (siteSettings?.payment_providers || []).filter((p) => p.enabled);

  const [customerName, setCustomerName] = useState(customerUser?.name || '');
  const [phone, setPhone] = useState(customerUser?.phone || '');
  const [altPhone, setAltPhone] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState(activeZones[0]?.id || '');
  const [region, setRegion] = useState(activeZones[0]?.region || 'Addis Ababa');
  const [city, setCity] = useState(activeZones[0]?.city || 'Addis Ababa');
  const [subcity, setSubcity] = useState('');
  const [woreda, setWoreda] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(enabledProviders[0]?.id || 'cod');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!selectedZoneId && activeZones.length > 0) {
      setSelectedZoneId(activeZones[0].id);
      setRegion(activeZones[0].region);
      setCity(activeZones[0].city);
    }
    if (!paymentMethod && enabledProviders.length > 0) {
      setPaymentMethod(enabledProviders[0].id);
    }
  }, [activeZones, enabledProviders, selectedZoneId, paymentMethod]);

  const handleZoneChange = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    const z = activeZones.find((item) => item.id === zoneId);
    if (z) {
      setRegion(z.region);
      setCity(z.city);
    }
  };

  const applySavedAddress = (addrId: string) => {
    const found = customerUser?.saved_addresses.find((a) => a.id === addrId);
    if (!found) return;
    setRegion(found.region);
    setCity(found.city);
    setSubcity(found.subcity);
    setWoreda(found.woreda);
    setAddressDetail(found.address_detail);
    setInstructions(found.instructions);
  };

  const currentZone = activeZones.find((z) => z.id === selectedZoneId);
  const deliveryFee = currentZone?.fee_etb ?? 200;
  const subtotal = cart.reduce((acc, item) => acc + item.product.price_etb * item.quantity, 0);
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customerToken) {
        headers.Authorization = `Bearer ${customerToken}`;
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customer_name: customerName,
          phone,
          alt_phone: altPhone,
          region,
          city,
          subcity,
          woreda,
          address_detail: addressDetail,
          instructions,
          payment_method: paymentMethod,
          zone_id: selectedZoneId,
          items: cart.map((c) => ({
            product_id: c.product.id,
            quantity: c.quantity,
            color: c.selectedColor,
            size: c.selectedSize,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not place order');

      setConfirmedOrder(data.order);
      clearCart();
      refreshBootstrap();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white dark:bg-[#111E2F] border-2 border-[#F7941D] rounded-2xl p-6 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E87500] dark:text-[#FFA238]">
              {lang === 'am' ? 'ትዕዛዝዎ ተመዝግቧል' : 'Order Successfully Received'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9] mt-1">
              {lang === 'am' ? 'እናመሰግናለን!' : 'Thank You for Shopping with Merkato TV!'}
            </h1>
          </div>

          <div className="bg-[#F7F8FA] dark:bg-[#16263A] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B7280] dark:text-[#94A3B8]">{lang === 'am' ? 'የትዕዛዝ ቁጥር' : 'Order Number'}</span>
              <span className="font-mono font-bold text-[#172D45] dark:text-[#F1F5F9]">{confirmedOrder.order_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280] dark:text-[#94A3B8]">{lang === 'am' ? 'ስልክ ቁጥር' : 'Phone Number'}</span>
              <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">{confirmedOrder.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280] dark:text-[#94A3B8]">{lang === 'am' ? 'የመክፈያ ዘዴ' : 'Payment Method'}</span>
              <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">{confirmedOrder.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280] dark:text-[#94A3B8]">{lang === 'am' ? 'የክፍያ ሁኔታ' : 'Payment Status'}</span>
              <span className="font-semibold text-[#E87500] dark:text-[#FFA238]">{confirmedOrder.payment_status}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E8EBF0] dark:border-[#243850] tabular-nums">
              <span className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'total')}</span>
              <span className="text-lg font-bold text-[#E87500] dark:text-[#FFA238]">{formatETB(confirmedOrder.total_etb)}</span>
            </div>
          </div>

          <p className="text-xs text-[#6B7280] dark:text-[#94A3B8]">
            {lang === 'am'
              ? 'ትዕዛዝዎን ለመከታተል የትዕዛዝ ቁጥርዎን እና ስልክ ቁጥርዎን ይያዙ።'
              : 'Save your Order Number and Phone Number to track your delivery status anytime.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/track-order?order=${encodeURIComponent(confirmedOrder.order_number)}`)}
              className="px-6 py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
            >
              {t(lang, 'navTrackOrder')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-[#172D45] dark:text-[#F1F5F9] text-sm font-semibold hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] cursor-pointer"
            >
              {t(lang, 'continueShopping')}
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
          {lang === 'am' ? 'ጋሪዎ ባዶ ነው።' : 'Your cart is empty'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-5 px-6 py-3 rounded-lg bg-[#F7941D] text-white text-sm font-bold cursor-pointer"
        >
          {t(lang, 'navShop')}
        </button>
      </main>
    );
  }

  const selectedProviderObj = enabledProviders.find((p) => p.id === paymentMethod);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-5 border-b border-[#E8EBF0] dark:border-[#243850] mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'የትዕዛዝ እና የመላኪያ ቅጽ' : 'Checkout'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#94A3B8] mt-1">
            {lang === 'am'
              ? 'መለያ ሳይከፍቱ በቀጥታ እንደ እንግዳ ማዘዝ ይችላሉ።'
              : 'Guest checkout is enabled—no account registration required.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9]">
          <Lock className="w-4 h-4 text-[#F7941D]" />
          <span>ETB Checkout</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {customerUser && customerUser.saved_addresses.length > 0 && (
            <div className="bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#172D45] dark:text-[#F1F5F9] mb-2">
                {lang === 'am' ? 'የተቀመጠ አድራሻ ይምረጡ' : 'Use a Saved Address'}
              </label>
              <select
                onChange={(e) => applySavedAddress(e.target.value)}
                defaultValue=""
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
              >
                <option value="">-- Select saved address --</option>
                {customerUser.saved_addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label} — {a.city}, {a.subcity}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Customer Contact */}
          <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {lang === 'am' ? '1. የደንበኛ መረጃ' : '1. Customer Information'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ሙሉ ስም *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Abebe Bikila"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ስልክ ቁጥር *' : 'Phone Number *'}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0911 00 00 00 or +251..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ተለዋጭ ስልክ (አማራጭ)' : 'Alternative Phone (Optional)'}
                </label>
                <input
                  type="tel"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="09..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Ethiopian Delivery Address */}
          <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {lang === 'am' ? '2. የመላኪያ አድራሻ (ኢትዮጵያ)' : '2. Delivery Location (Ethiopia)'}
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                {lang === 'am' ? 'የመላኪያ ዞን እና ክፍያ *' : 'Delivery Zone *'}
              </label>
              <select
                value={selectedZoneId}
                onChange={(e) => handleZoneChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] focus:border-[#F7941D] focus:outline-none"
              >
                {activeZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.region} — {z.city} ({formatETB(z.fee_etb)} · {z.estimated_days})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ክልል / ከተማ አስተዳደር *' : 'Region *'}
                </label>
                <input
                  type="text"
                  required
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] focus:border-[#F7941D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ከተማ *' : 'City *'}
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] focus:border-[#F7941D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ክፍለ ከተማ / ወረዳ' : 'Sub-city / District'}
                </label>
                <input
                  type="text"
                  value={subcity}
                  onChange={(e) => setSubcity(e.target.value)}
                  placeholder="e.g. Bole, Yeka, Kirkos"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ወረዳ / ቀበሌ' : 'Woreda / Kebele (Optional)'}
                </label>
                <input
                  type="text"
                  value={woreda}
                  onChange={(e) => setWoreda(e.target.value)}
                  placeholder="e.g. Woreda 03"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'ዝርዝር የመኖሪያ/የቢሮ አድራሻ *' : 'Specific Delivery Address / Landmark *'}
                </label>
                <input
                  type="text"
                  required
                  value={addressDetail}
                  onChange={(e) => setAddressDetail(e.target.value)}
                  placeholder="e.g. Near Edna Mall, Building 4, 2nd Floor"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">
                  {lang === 'am' ? 'የመላኪያ መመሪያ (አማራጭ)' : 'Location Instructions (Optional)'}
                </label>
                <textarea
                  rows={2}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g. Please call 15 minutes before arrival"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B] focus:border-[#F7941D] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#172D45] dark:text-[#F1F5F9]">
              {lang === 'am' ? '3. የክፍያ ዘዴ' : '3. Payment Method'}
            </h2>

            <div className="space-y-2.5">
              {enabledProviders.map((prov) => (
                <label
                  key={prov.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === prov.id
                      ? 'border-[#F7941D] bg-[#F7941D]/10'
                      : 'border-[#E8EBF0] dark:border-[#243850] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={prov.id}
                    checked={paymentMethod === prov.id}
                    onChange={() => setPaymentMethod(prov.id)}
                    className="mt-1 accent-[#F7941D]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9]">
                        {lang === 'am' ? prov.name_am : prov.name}
                      </span>
                      {!prov.configured && (
                        <span className="text-[11px] font-semibold text-[#E87500] dark:text-[#FFA238]">
                          {lang === 'am' ? 'በእጅ ማረጋገጫ' : 'Manual Verification'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1">
                      {lang === 'am' ? prov.instructions_am : prov.instructions_en}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            {selectedProviderObj && !selectedProviderObj.configured && (
              <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#16263A] border border-[#E8EBF0] dark:border-[#243850] text-xs text-[#202633] dark:text-[#DCE4EE] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#F7941D] shrink-0 mt-0.5" />
                <span>
                  {lang === 'am'
                    ? 'ማሳሰቢያ፡ ይህ የክፍያ መንገድ በቀጥታ ከባንክ ጋር ገና አልተገናኘም። ትዕዛዝዎ በመጠባበቅ ላይ ተመዝግቦ የድጋፍ ቡድናችን ይደውልልዎታል።'
                    : 'Honest Gateway Notice: Live API keys for this provider are not yet configured. Submitting this order records it as Pending Confirmation rather than simulating an instant payment.'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Summary Column */}
        <aside className="lg:col-span-5 bg-[#F7F8FA] dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-4 sticky top-28">
          <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'የትዕዛዝ ዝርዝር' : 'Your Order'}
          </h2>

          <div className="divide-y divide-[#E8EBF0] dark:divide-[#243850] max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.selectedColor || ''}-${item.selectedSize || ''}`}
                className="py-3 flex items-center gap-3"
              >
                <div className="w-14 h-12 rounded-lg bg-white dark:bg-[#16263A] border border-[#E8EBF0] dark:border-[#243850] overflow-hidden shrink-0">
                  <SafeImage src={item.product.images[0]} alt={item.product.name_en} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-[#172D45] dark:text-[#F1F5F9] truncate">
                    {getProductTitle(item.product, lang)}
                  </div>
                  <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                    Qty: {item.quantity} × {formatETB(item.product.price_etb)}
                  </div>
                </div>
                <div className="text-xs font-bold text-[#172D45] dark:text-[#F1F5F9] tabular-nums">
                  {formatETB(item.product.price_etb * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-3 border-t border-[#E8EBF0] dark:border-[#243850] text-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#6B7280] dark:text-[#94A3B8]">{t(lang, 'subtotal')}</span>
              <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">{formatETB(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280] dark:text-[#94A3B8] inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#F7941D]" />
                <span>{t(lang, 'deliveryFee')}</span>
              </span>
              <span className="font-semibold text-[#172D45] dark:text-[#F1F5F9]">{formatETB(deliveryFee)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E8EBF0] dark:border-[#243850] items-baseline">
              <span className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{t(lang, 'total')}</span>
              <span className="text-2xl font-bold text-[#E87500] dark:text-[#FFA238]">{formatETB(total)}</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-400 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] py-3 px-4 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? lang === 'am'
                ? 'በመመዝገብ ላይ...'
                : 'Placing Order...'
              : lang === 'am'
                ? 'ትዕዛዝ አረጋግጥ'
                : 'Place Order'}
          </button>
        </aside>
      </form>
    </main>
  );
};
