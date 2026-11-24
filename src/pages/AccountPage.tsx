import { Heart, Lock, LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { Order, SavedAddress } from '../types';
import { formatETB } from '../utils/format';

export const AccountPage: React.FC = () => {
  const {
    lang,
    route,
    customerToken,
    customerUser,
    setCustomerSession,
    products,
    wishlist,
    navigate,
    showToast,
  } = useStore();

  const initialTab = useMemo(() => {
    const q = route.includes('?') ? new URLSearchParams(route.split('?')[1]) : null;
    return q?.get('tab') || 'profile';
  }, [route]);

  const [tab, setTab] = useState(initialTab);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  // Address form
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrRegion, setAddrRegion] = useState('Addis Ababa');
  const [addrCity, setAddrCity] = useState('Addis Ababa');
  const [addrSubcity, setAddrSubcity] = useState('');
  const [addrDetail, setAddrDetail] = useState('');

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!customerToken) return;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${customerToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          setCustomerSession(customerToken, data.user);
          setOrders(data.orders || []);
        }
      })
      .catch(() => {});
  }, [customerToken, setCustomerSession]);

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = authMode === 'login' ? { phone, password } : { name, phone, email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      setCustomerSession(data.token, data.user);
      showToast(authMode === 'login' ? 'Signed in' : 'Account created');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerToken || !customerUser) return;
    const nextAddresses: SavedAddress[] = [
      ...customerUser.saved_addresses,
      {
        id: `addr-${Date.now()}`,
        label: addrLabel,
        region: addrRegion,
        city: addrCity,
        subcity: addrSubcity,
        woreda: '',
        address_detail: addrDetail,
        instructions: '',
      },
    ];
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ saved_addresses: nextAddresses }),
    });
    if (res.ok) {
      const data = await res.json();
      setCustomerSession(customerToken, data.user);
      setAddrSubcity('');
      setAddrDetail('');
      showToast('Address saved');
    }
  };

  const handleRemoveAddress = async (id: string) => {
    if (!customerToken || !customerUser) return;
    const next = customerUser.saved_addresses.filter((a) => a.id !== id);
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ saved_addresses: next }),
    });
    if (res.ok) {
      const data = await res.json();
      setCustomerSession(customerToken, data.user);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerToken) return;
    const res = await fetch('/api/auth/password', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Failed to update password');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    showToast('Password updated successfully');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E8EBF0] dark:border-[#243850]">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
          {customerUser
            ? `${lang === 'am' ? 'ሰላም' : 'Welcome'}, ${customerUser.name}`
            : lang === 'am'
              ? 'የደንበኛ መለያ እና ተወዳጆች'
              : 'Customer Account & Wishlist'}
        </h1>
        {customerUser && (
          <button
            type="button"
            onClick={() => setCustomerSession(null, null)}
            className="px-4 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-sm font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:bg-[#F7F8FA] dark:hover:bg-[#1B2E46] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'am' ? 'ውጣ' : 'Logout'}</span>
          </button>
        )}
      </div>

      {/* Wishlist accessible even before login */}
      {tab === 'wishlist' && !customerUser && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#172D45] dark:text-[#F1F5F9]">
            {lang === 'am' ? 'የተወዳጆች ዝርዝር' : 'Saved Wishlist'} ({wishlistProducts.length})
          </h2>
          {wishlistProducts.length === 0 ? (
            <p className="text-sm text-[#6B7280] dark:text-[#94A3B8]">No items saved to your wishlist yet.</p>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {wishlistProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {!customerUser ? (
        <div className="max-w-md mx-auto bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={`py-2 text-xs font-bold rounded-md cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white dark:bg-[#111E2F] text-[#172D45] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#94A3B8]'
              }`}
            >
              {lang === 'am' ? 'ግባ' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={`py-2 text-xs font-bold rounded-md cursor-pointer ${
                authMode === 'register'
                  ? 'bg-white dark:bg-[#111E2F] text-[#172D45] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#6B7280] dark:text-[#94A3B8]'
              }`}
            >
              {lang === 'am' ? 'አዲስ መለያ ክፈት' : 'Create Account'}
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-3.5">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0911000000"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
              />
            </div>
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
              />
            </div>

            {authError && <div className="text-xs text-red-600 dark:text-red-400 font-medium">{authError}</div>}

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
            >
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3 space-y-1">
            {[
              { id: 'profile', label: 'Personal Information', icon: User },
              { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
              { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
              { id: 'security', label: 'Password & Settings', icon: Lock },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full px-4 py-3 rounded-lg text-sm font-semibold flex items-center gap-2.5 cursor-pointer ${
                    tab === item.id
                      ? 'bg-[#F7941D] text-white'
                      : 'bg-[#F7F8FA] dark:bg-[#111E2F] text-[#172D45] dark:text-[#DCE4EE] hover:bg-[#E8EBF0]/60 dark:hover:bg-[#1B2E46]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          <section className="lg:col-span-9">
            {tab === 'profile' && (
              <div className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">Personal Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-3.5 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg">
                    <div className="text-xs text-[#6B7280] dark:text-[#94A3B8]">Full Name</div>
                    <div className="font-bold text-[#172D45] dark:text-[#F1F5F9] mt-0.5">{customerUser.name}</div>
                  </div>
                  <div className="p-3.5 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg">
                    <div className="text-xs text-[#6B7280] dark:text-[#94A3B8]">Phone Number</div>
                    <div className="font-bold text-[#172D45] dark:text-[#F1F5F9] mt-0.5">{customerUser.phone}</div>
                  </div>
                  <div className="p-3.5 bg-[#F7F8FA] dark:bg-[#16263A] rounded-lg">
                    <div className="text-xs text-[#6B7280] dark:text-[#94A3B8]">Email</div>
                    <div className="font-bold text-[#172D45] dark:text-[#F1F5F9] mt-0.5">{customerUser.email || 'Not provided'}</div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'orders' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">My Orders</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#6B7280] dark:text-[#94A3B8]">You have not placed any orders yet.</p>
                ) : (
                  orders.map((o) => (
                    <div key={o.id} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="font-mono font-bold text-[#172D45] dark:text-[#F1F5F9]">{o.order_number}</div>
                        <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
                          {new Date(o.created_at).toLocaleDateString()} · {o.status} · {o.payment_method}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-[#E87500] dark:text-[#FFA238] tabular-nums">{formatETB(o.total_etb)}</span>
                        <button
                          type="button"
                          onClick={() => navigate(`/track-order?order=${encodeURIComponent(o.order_number)}`)}
                          className="px-3.5 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#243850] text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] hover:border-[#F7941D] cursor-pointer"
                        >
                          Track
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'addresses' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {customerUser.saved_addresses.map((a) => (
                    <div key={a.id} className="p-4 bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl flex justify-between items-start">
                      <div className="text-sm">
                        <div className="font-bold text-[#172D45] dark:text-[#F1F5F9]">{a.label}</div>
                        <div className="text-xs text-[#6B7280] dark:text-[#94A3B8] mt-1">
                          {a.region}, {a.city} {a.subcity ? `(${a.subcity})` : ''}
                        </div>
                        <div className="text-xs text-[#202633] dark:text-[#DCE4EE] mt-1">{a.address_detail}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAddress(a.id)}
                        className="text-[#6B7280] dark:text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddAddress} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-5 space-y-3">
                  <h3 className="text-sm font-bold text-[#172D45] dark:text-[#F1F5F9] inline-flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#F7941D]" />
                    <span>Add New Ethiopian Delivery Address</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home / Office)"
                      className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                    />
                    <input
                      type="text"
                      required
                      value={addrRegion}
                      onChange={(e) => setAddrRegion(e.target.value)}
                      placeholder="Region"
                      className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                    />
                    <input
                      type="text"
                      required
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                    />
                    <input
                      type="text"
                      value={addrSubcity}
                      onChange={(e) => setAddrSubcity(e.target.value)}
                      placeholder="Sub-city / District"
                      className="px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                    />
                    <input
                      type="text"
                      required
                      value={addrDetail}
                      onChange={(e) => setAddrDetail(e.target.value)}
                      placeholder="Specific address / landmark"
                      className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9] placeholder:text-[#6B7280] dark:placeholder:text-[#64748B]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#172D45] dark:bg-[#19324E] hover:bg-[#172D45]/90 dark:hover:bg-[#214063] text-white text-xs font-bold cursor-pointer"
                  >
                    Save Address
                  </button>
                </form>
              </div>
            )}

            {tab === 'wishlist' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {wishlistProducts.length === 0 ? (
                  <p className="text-sm text-[#6B7280] dark:text-[#94A3B8] col-span-full">Your wishlist is empty.</p>
                ) : (
                  wishlistProducts.map((p) => <ProductCard key={p.id} product={p} />)
                )}
              </div>
            )}

            {tab === 'security' && (
              <form onSubmit={handlePasswordChange} className="bg-white dark:bg-[#111E2F] border border-[#E8EBF0] dark:border-[#243850] rounded-xl p-6 max-w-md space-y-4">
                <h2 className="text-lg font-bold text-[#172D45] dark:text-[#F1F5F9]">Change Password</h2>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172D45] dark:text-[#F1F5F9] mb-1">New Password (min 6 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] dark:border-[#263B54] bg-white dark:bg-[#0D1826] text-sm text-[#202633] dark:text-[#F1F5F9]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#F7941D] text-white text-sm font-bold cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
};
