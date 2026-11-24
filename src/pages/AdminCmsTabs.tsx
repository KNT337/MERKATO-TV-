import {
  Check,
  Edit3,
  Plus,
  Radio,
  Save,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import React, { useState } from 'react';
import { CategoryIcon } from '../components/CategoryIcon';
import { SafeImage } from '../components/SafeImage';
import {
  Category,
  DeliveryZone,
  HeroSlide,
  Product,
  SiteSettings,
  TVRecordedProgram,
  TVScheduleItem,
  TVSettings,
} from '../types';
import { formatETB } from '../utils/format';

const ICON_OPTIONS = [
  'Tv',
  'Plug',
  'UtensilsCrossed',
  'Sofa',
  'Shirt',
  'Sparkles',
  'HeartPulse',
  'Dumbbell',
  'Baby',
  'Car',
  'BookOpen',
  'Package',
];

function readImageFile(file: File, cb: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') cb(reader.result);
  };
  reader.readAsDataURL(file);
}

/* ============================================================================
   1. CATEGORIES CRUD TAB
============================================================================ */
interface CategoriesTabProps {
  categories: Category[];
  staffToken: string;
  onRefresh: () => Promise<void>;
  showToast: (msg: string) => void;
}

export const AdminCategoriesTab: React.FC<CategoriesTabProps> = ({
  categories,
  staffToken,
  onRefresh,
  showToast,
}) => {
  const [editing, setEditing] = useState<Partial<Category> | null>(null);

  const openNew = () => {
    setEditing({
      name_en: '',
      name_am: '',
      slug: '',
      icon: 'Package',
      image: '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg',
      sort_order: categories.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const isUpdate = Boolean(editing.id);
    const res = await fetch(
      isUpdate ? `/api/admin/categories/${editing.id}` : '/api/admin/categories',
      {
        method: isUpdate ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify(editing),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Failed to save category');
      return;
    }
    setEditing(null);
    await onRefresh();
    showToast(isUpdate ? 'Category updated' : 'Category created');
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    if (res.ok) {
      await onRefresh();
      showToast('Category deleted');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#172D45]">Product Categories ({categories.length})</h2>
          <p className="text-xs text-[#6B7280]">Manage storefront navigation categories, Amharic labels, icons, and display order.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border-2 border-[#F7941D] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#172D45]">
              {editing.id ? `Edit Category: ${editing.name_en}` : 'Create New Category'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-[#6B7280] hover:text-[#172D45] cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Category Name (English) *</label>
              <input
                type="text"
                required
                value={editing.name_en || ''}
                onChange={(e) => setEditing({ ...editing, name_en: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category Name (Amharic)</label>
              <input
                type="text"
                value={editing.name_am || ''}
                onChange={(e) => setEditing({ ...editing, name_am: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Icon</label>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-lg border border-[#E8EBF0] bg-[#F7F8FA] flex items-center justify-center text-[#F7941D] shrink-0">
                  <CategoryIcon name={editing.icon || 'Package'} className="w-4 h-4" />
                </div>
                <select
                  value={editing.icon || 'Package'}
                  onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border border-[#E8EBF0] text-sm bg-white"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sort Order</label>
              <input
                type="number"
                value={editing.sort_order ?? 1}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] text-sm tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold">Category Banner Image URL</label>
                <label className="text-xs font-semibold text-[#E87500] hover:underline cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) readImageFile(f, (dataUrl) => setEditing({ ...editing, image: dataUrl }));
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={editing.image || ''}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] text-xs font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{editing.id ? 'Save Category Changes' : 'Create Category'}</span>
          </button>
        </form>
      )}

      <div className="bg-white border border-[#E8EBF0] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#F7F8FA] border-b border-[#E8EBF0] text-xs font-bold text-[#172D45]">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Category</th>
              <th className="p-3">Amharic Name</th>
              <th className="p-3">Slug</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8EBF0]">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-[#F7F8FA]/60">
                <td className="p-3 tabular-nums font-mono text-xs">{cat.sort_order}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#F7F8FA] border border-[#E8EBF0] flex items-center justify-center text-[#F7941D] shrink-0">
                      <CategoryIcon name={cat.icon} className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-[#172D45]">{cat.name_en}</span>
                  </div>
                </td>
                <td className="p-3 text-[#202633]">{cat.name_am}</td>
                <td className="p-3 font-mono text-xs text-[#6B7280]">{cat.slug}</td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...cat })}
                      className="p-1.5 rounded border border-[#E8EBF0] text-[#172D45] hover:border-[#F7941D] cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      className="p-1.5 rounded border border-[#E8EBF0] text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ============================================================================
   2. LIVE TV STUDIO + SCHEDULE + RECORDED PROGRAMS TAB
============================================================================ */
interface LiveTvTabProps {
  tvForm: TVSettings;
  setTvForm: React.Dispatch<React.SetStateAction<TVSettings | null>>;
  adminProducts: Product[];
  onSave: (e: React.FormEvent) => Promise<void>;
}

export const AdminLiveTvTab: React.FC<LiveTvTabProps> = ({
  tvForm,
  setTvForm,
  adminProducts,
  onSave,
}) => {
  const [newSched, setNewSched] = useState<TVScheduleItem>({
    id: '',
    time_label: '10:00 AM EAT',
    title_en: '',
    title_am: '',
    presenter: '',
    product_slug: '',
  });
  const [newRec, setNewRec] = useState<TVRecordedProgram>({
    id: '',
    title_en: '',
    title_am: '',
    presenter: '',
    duration: '12:00',
    video_url: '',
    thumbnail: '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg',
    product_slug: '',
    broadcast_date: new Date().toISOString().slice(0, 10),
  });

  const addScheduleSlot = () => {
    if (!newSched.title_en.trim()) return;
    const item: TVScheduleItem = {
      ...newSched,
      id: `sch-${Date.now()}`,
    };
    setTvForm({ ...tvForm, schedule: [...(tvForm.schedule || []), item] });
    setNewSched({
      id: '',
      time_label: '10:00 AM EAT',
      title_en: '',
      title_am: '',
      presenter: '',
      product_slug: '',
    });
  };

  const removeScheduleSlot = (id: string) => {
    setTvForm({ ...tvForm, schedule: tvForm.schedule.filter((s) => s.id !== id) });
  };

  const addRecordedProgram = () => {
    if (!newRec.title_en.trim()) return;
    const item: TVRecordedProgram = {
      ...newRec,
      id: `rec-${Date.now()}`,
    };
    setTvForm({ ...tvForm, recorded_programs: [...(tvForm.recorded_programs || []), item] });
    setNewRec({
      id: '',
      title_en: '',
      title_am: '',
      presenter: '',
      duration: '12:00',
      video_url: '',
      thumbnail: '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg',
      product_slug: '',
      broadcast_date: new Date().toISOString().slice(0, 10),
    });
  };

  const removeRecordedProgram = (id: string) => {
    setTvForm({ ...tvForm, recorded_programs: tvForm.recorded_programs.filter((r) => r.id !== id) });
  };

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#172D45] inline-flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#F7941D]" />
              <span>Live TV Broadcast Studio Settings</span>
            </h2>
            <p className="text-xs text-[#6B7280]">Control stream URL, LIVE indicator, studio presenter, featured QR product, schedule, and recorded programs.</p>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save All Live TV Settings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">HLS (.m3u8) or MP4 Video Stream URL</label>
            <input
              type="text"
              value={tvForm.stream_url}
              onChange={(e) => setTvForm({ ...tvForm, stream_url: e.target.value })}
              placeholder="Leave empty to show broadcast standby display, or enter https://.../stream.m3u8"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Program Title (English)</label>
            <input
              type="text"
              value={tvForm.program_title_en}
              onChange={(e) => setTvForm({ ...tvForm, program_title_en: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Program Title (Amharic)</label>
            <input
              type="text"
              value={tvForm.program_title_am}
              onChange={(e) => setTvForm({ ...tvForm, program_title_am: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Presenter Name</label>
            <input
              type="text"
              value={tvForm.presenter_name}
              onChange={(e) => setTvForm({ ...tvForm, presenter_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Presenter Title / Role</label>
            <input
              type="text"
              value={tvForm.presenter_title}
              onChange={(e) => setTvForm({ ...tvForm, presenter_title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Featured Live On-Air Product</label>
            <select
              value={tvForm.featured_product_id || ''}
              onChange={(e) =>
                setTvForm({ ...tvForm, featured_product_id: e.target.value ? Number(e.target.value) : null })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8EBF0] text-sm bg-white"
            >
              <option value="">— None Selected —</option>
              {adminProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name_en} ({formatETB(p.price_etb)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#172D45] cursor-pointer">
          <input
            type="checkbox"
            checked={tvForm.is_live}
            onChange={(e) => setTvForm({ ...tvForm, is_live: e.target.checked })}
            className="accent-[#F7941D] w-4 h-4"
          />
          <span>Show LIVE Broadcast Indicator on Website</span>
        </label>
      </div>

      {/* UPCOMING PROGRAM SCHEDULE */}
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#172D45]">Upcoming Program Schedule ({tvForm.schedule?.length || 0})</h3>
        <div className="space-y-2">
          {(tvForm.schedule || []).map((slot, idx) => (
            <div key={slot.id} className="p-3 bg-[#F7F8FA] rounded-lg border border-[#E8EBF0] grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs">
              <input
                type="text"
                value={slot.time_label}
                onChange={(e) => {
                  const next = [...tvForm.schedule];
                  next[idx] = { ...next[idx], time_label: e.target.value };
                  setTvForm({ ...tvForm, schedule: next });
                }}
                placeholder="Time"
                className="md:col-span-2 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white font-semibold"
              />
              <input
                type="text"
                value={slot.title_en}
                onChange={(e) => {
                  const next = [...tvForm.schedule];
                  next[idx] = { ...next[idx], title_en: e.target.value };
                  setTvForm({ ...tvForm, schedule: next });
                }}
                placeholder="Title (EN)"
                className="md:col-span-3 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
              />
              <input
                type="text"
                value={slot.title_am}
                onChange={(e) => {
                  const next = [...tvForm.schedule];
                  next[idx] = { ...next[idx], title_am: e.target.value };
                  setTvForm({ ...tvForm, schedule: next });
                }}
                placeholder="Title (AM)"
                className="md:col-span-3 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
              />
              <input
                type="text"
                value={slot.presenter}
                onChange={(e) => {
                  const next = [...tvForm.schedule];
                  next[idx] = { ...next[idx], presenter: e.target.value };
                  setTvForm({ ...tvForm, schedule: next });
                }}
                placeholder="Presenter"
                className="md:col-span-2 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
              />
              <div className="md:col-span-2 flex items-center gap-1">
                <select
                  value={slot.product_slug || ''}
                  onChange={(e) => {
                    const next = [...tvForm.schedule];
                    next[idx] = { ...next[idx], product_slug: e.target.value };
                    setTvForm({ ...tvForm, schedule: next });
                  }}
                  className="flex-1 min-w-0 px-2 py-1.5 rounded border border-[#E8EBF0] bg-white"
                >
                  <option value="">No product</option>
                  {adminProducts.map((p) => (
                    <option key={p.id} value={p.slug}>{p.sku}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeScheduleSlot(slot.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  title="Remove slot"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E8EBF0] grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
          <input
            type="text"
            value={newSched.time_label}
            onChange={(e) => setNewSched({ ...newSched, time_label: e.target.value })}
            placeholder="Time (e.g. 08:00 PM EAT)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <input
            type="text"
            value={newSched.title_en}
            onChange={(e) => setNewSched({ ...newSched, title_en: e.target.value })}
            placeholder="Program Title (EN)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <input
            type="text"
            value={newSched.title_am}
            onChange={(e) => setNewSched({ ...newSched, title_am: e.target.value })}
            placeholder="Program Title (AM)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <input
            type="text"
            value={newSched.presenter}
            onChange={(e) => setNewSched({ ...newSched, presenter: e.target.value })}
            placeholder="Presenter Name"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <button
            type="button"
            onClick={addScheduleSlot}
            className="px-3 py-2 rounded-lg bg-[#172D45] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slot</span>
          </button>
        </div>
      </div>

      {/* RECORDED PROGRAMS ARCHIVE */}
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#172D45]">Recorded Programs Archive ({tvForm.recorded_programs?.length || 0})</h3>
        <div className="space-y-3">
          {(tvForm.recorded_programs || []).map((rec, idx) => (
            <div key={rec.id} className="p-3 bg-[#F7F8FA] rounded-lg border border-[#E8EBF0] space-y-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={rec.title_en}
                  onChange={(e) => {
                    const next = [...tvForm.recorded_programs];
                    next[idx] = { ...next[idx], title_en: e.target.value };
                    setTvForm({ ...tvForm, recorded_programs: next });
                  }}
                  placeholder="Title (EN)"
                  className="px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white font-semibold"
                />
                <input
                  type="text"
                  value={rec.title_am}
                  onChange={(e) => {
                    const next = [...tvForm.recorded_programs];
                    next[idx] = { ...next[idx], title_am: e.target.value };
                    setTvForm({ ...tvForm, recorded_programs: next });
                  }}
                  placeholder="Title (AM)"
                  className="px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
                />
                <input
                  type="text"
                  value={rec.presenter}
                  onChange={(e) => {
                    const next = [...tvForm.recorded_programs];
                    next[idx] = { ...next[idx], presenter: e.target.value };
                    setTvForm({ ...tvForm, recorded_programs: next });
                  }}
                  placeholder="Presenter"
                  className="px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={rec.duration}
                    onChange={(e) => {
                      const next = [...tvForm.recorded_programs];
                      next[idx] = { ...next[idx], duration: e.target.value };
                      setTvForm({ ...tvForm, recorded_programs: next });
                    }}
                    placeholder="Duration"
                    className="w-20 px-2 py-1.5 rounded border border-[#E8EBF0] bg-white"
                  />
                  <input
                    type="text"
                    value={rec.broadcast_date}
                    onChange={(e) => {
                      const next = [...tvForm.recorded_programs];
                      next[idx] = { ...next[idx], broadcast_date: e.target.value };
                      setTvForm({ ...tvForm, recorded_programs: next });
                    }}
                    placeholder="YYYY-MM-DD"
                    className="flex-1 px-2 py-1.5 rounded border border-[#E8EBF0] bg-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => removeRecordedProgram(rec.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={rec.video_url}
                  onChange={(e) => {
                    const next = [...tvForm.recorded_programs];
                    next[idx] = { ...next[idx], video_url: e.target.value };
                    setTvForm({ ...tvForm, recorded_programs: next });
                  }}
                  placeholder="Video URL (.mp4 / .m3u8)"
                  className="px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white font-mono"
                />
                <input
                  type="text"
                  value={rec.thumbnail}
                  onChange={(e) => {
                    const next = [...tvForm.recorded_programs];
                    next[idx] = { ...next[idx], thumbnail: e.target.value };
                    setTvForm({ ...tvForm, recorded_programs: next });
                  }}
                  placeholder="Thumbnail URL"
                  className="px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white font-mono"
                />
                <select
                  value={rec.product_slug || ''}
                  onChange={(e) => {
                    const next = [...tvForm.recorded_programs];
                    next[idx] = { ...next[idx], product_slug: e.target.value };
                    setTvForm({ ...tvForm, recorded_programs: next });
                  }}
                  className="px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
                >
                  <option value="">Linked Product (Optional)</option>
                  {adminProducts.map((p) => (
                    <option key={p.id} value={p.slug}>{p.sku} — {p.name_en}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E8EBF0] grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <input
            type="text"
            value={newRec.title_en}
            onChange={(e) => setNewRec({ ...newRec, title_en: e.target.value })}
            placeholder="Recording Title (EN)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <input
            type="text"
            value={newRec.presenter}
            onChange={(e) => setNewRec({ ...newRec, presenter: e.target.value })}
            placeholder="Presenter Name"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <input
            type="text"
            value={newRec.video_url}
            onChange={(e) => setNewRec({ ...newRec, video_url: e.target.value })}
            placeholder="MP4 / HLS Video URL"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0] font-mono"
          />
          <button
            type="button"
            onClick={addRecordedProgram}
            className="px-3 py-2 rounded-lg bg-[#172D45] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Recording</span>
          </button>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
          >
            Save Live TV Schedule & Programs
          </button>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   3. PROMOTIONS, ANNOUNCEMENT BAR & HERO BANNERS TAB
============================================================================ */
interface PromotionsTabProps {
  adminSlides: HeroSlide[];
  siteForm: SiteSettings | null;
  setSiteForm: React.Dispatch<React.SetStateAction<SiteSettings | null>>;
  staffToken: string;
  onRefreshDashboard: () => Promise<void>;
  onRefreshBootstrap: () => Promise<void>;
  onSaveSiteSettings: (e: React.FormEvent) => Promise<void>;
  showToast: (msg: string) => void;
}

export const AdminPromotionsTab: React.FC<PromotionsTabProps> = ({
  adminSlides,
  siteForm,
  setSiteForm,
  staffToken,
  onRefreshDashboard,
  onRefreshBootstrap,
  onSaveSiteSettings,
  showToast,
}) => {
  const [editingSlide, setEditingSlide] = useState<Partial<HeroSlide> | null>(null);

  const openNewSlide = () => {
    setEditingSlide({
      title_en: '',
      title_am: '',
      subtitle_en: '',
      subtitle_am: '',
      badge_en: 'TV Special',
      badge_am: 'ልዩ ቅናሽ',
      image: '/src/assets/images/hero_tv_shopping_studio_1795435029308.jpg',
      cta_label_en: 'Shop Now',
      cta_label_am: 'አሁን ይዘዙ',
      cta_link: '/deals',
      active: true,
    });
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;
    const isUpdate = Boolean(editingSlide.id);
    const res = await fetch(
      isUpdate ? `/api/admin/slides/${editingSlide.id}` : '/api/admin/slides',
      {
        method: isUpdate ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify(editingSlide),
      }
    );
    if (res.ok) {
      setEditingSlide(null);
      await onRefreshDashboard();
      await onRefreshBootstrap();
      showToast(isUpdate ? 'Banner updated' : 'Promotional banner added');
    }
  };

  const handleToggleSlide = async (slide: HeroSlide) => {
    const res = await fetch(`/api/admin/slides/${slide.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({ active: !slide.active }),
    });
    if (res.ok) {
      await onRefreshDashboard();
      await onRefreshBootstrap();
      showToast(slide.active ? 'Banner hidden from homepage' : 'Banner activated');
    }
  };

  const handleDeleteSlide = async (id: number) => {
    await fetch(`/api/admin/slides/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    await onRefreshDashboard();
    await onRefreshBootstrap();
    showToast('Banner deleted');
  };

  return (
    <div className="space-y-6">
      {/* Top Announcement Strip */}
      {siteForm && (
        <form onSubmit={onSaveSiteSettings} className="bg-white border border-[#E8EBF0] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#172D45]">Top Storefront Announcement Strip</h2>
              <p className="text-xs text-[#6B7280]">Displayed as a slim orange alert banner above the site header.</p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#172D45] cursor-pointer">
              <input
                type="checkbox"
                checked={siteForm.announcement_bar?.enabled || false}
                onChange={(e) =>
                  setSiteForm({
                    ...siteForm,
                    announcement_bar: { ...siteForm.announcement_bar, enabled: e.target.checked },
                  })
                }
                className="accent-[#F7941D] w-4 h-4"
              />
              <span>Show Announcement Bar</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={siteForm.announcement_bar?.text_en || ''}
              onChange={(e) =>
                setSiteForm({
                  ...siteForm,
                  announcement_bar: { ...siteForm.announcement_bar, text_en: e.target.value },
                })
              }
              placeholder="Announcement Text (English)"
              className="px-3 py-2 rounded-lg border border-[#E8EBF0] text-sm"
            />
            <input
              type="text"
              value={siteForm.announcement_bar?.text_am || ''}
              onChange={(e) =>
                setSiteForm({
                  ...siteForm,
                  announcement_bar: { ...siteForm.announcement_bar, text_am: e.target.value },
                })
              }
              placeholder="Announcement Text (Amharic)"
              className="px-3 py-2 rounded-lg border border-[#E8EBF0] text-sm"
            />
            <input
              type="text"
              value={siteForm.announcement_bar?.link || '/deals'}
              onChange={(e) =>
                setSiteForm({
                  ...siteForm,
                  announcement_bar: { ...siteForm.announcement_bar, link: e.target.value },
                })
              }
              placeholder="Target route (e.g. /deals)"
              className="px-3 py-2 rounded-lg border border-[#E8EBF0] text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[#172D45] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Announcement Bar</span>
          </button>
        </form>
      )}

      {/* Hero Banners */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#172D45]">Homepage Hero Banners ({adminSlides.length})</h2>
            <p className="text-xs text-[#6B7280]">Add, edit, toggle visibility, upload custom artwork, or delete homepage slides.</p>
          </div>
          <button
            type="button"
            onClick={openNewSlide}
            className="px-4 py-2 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Hero Banner</span>
          </button>
        </div>

        {editingSlide && (
          <form onSubmit={handleSaveSlide} className="bg-white border-2 border-[#F7941D] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#172D45]">
                {editingSlide.id ? `Edit Banner: ${editingSlide.title_en}` : 'Create Promotional Hero Banner'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
                className="text-xs font-semibold text-[#6B7280] cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input
                type="text"
                required
                value={editingSlide.title_en || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, title_en: e.target.value })}
                placeholder="Headline (English) *"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <input
                type="text"
                value={editingSlide.title_am || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, title_am: e.target.value })}
                placeholder="Headline (Amharic)"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <input
                type="text"
                value={editingSlide.subtitle_en || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, subtitle_en: e.target.value })}
                placeholder="Subtitle (English)"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <input
                type="text"
                value={editingSlide.subtitle_am || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, subtitle_am: e.target.value })}
                placeholder="Subtitle (Amharic)"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <input
                type="text"
                value={editingSlide.badge_en || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, badge_en: e.target.value })}
                placeholder="Badge Label (EN)"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <input
                type="text"
                value={editingSlide.badge_am || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, badge_am: e.target.value })}
                placeholder="Badge Label (AM)"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <input
                type="text"
                value={editingSlide.cta_label_en || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, cta_label_en: e.target.value })}
                placeholder="Button Text (EN)"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <input
                type="text"
                value={editingSlide.cta_label_am || ''}
                onChange={(e) => setEditingSlide({ ...editingSlide, cta_label_am: e.target.value })}
                placeholder="Button Text (AM)"
                className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
              />
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold">Banner Image URL</span>
                  <label className="text-xs font-semibold text-[#E87500] cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) readImageFile(f, (dataUrl) => setEditingSlide({ ...editingSlide, image: dataUrl }));
                      }}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={editingSlide.image || ''}
                  onChange={(e) => setEditingSlide({ ...editingSlide, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] text-xs font-mono"
                />
              </div>
              <div>
                <span className="block text-xs font-semibold mb-1">Target Route / URL</span>
                <input
                  type="text"
                  value={editingSlide.cta_link || ''}
                  onChange={(e) => setEditingSlide({ ...editingSlide, cta_link: e.target.value })}
                  placeholder="/deals or /product/..."
                  className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] text-xs font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#F7941D] text-white text-xs font-bold cursor-pointer"
            >
              {editingSlide.id ? 'Save Banner Changes' : 'Publish Banner'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adminSlides.map((s) => (
            <div key={s.id} className="bg-white border border-[#E8EBF0] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/7] bg-[#F7F8FA] relative">
                <SafeImage src={s.image} alt={s.title_en} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#172D45] truncate">{s.title_en}</div>
                  <div className="text-xs text-[#6B7280] truncate">{s.cta_link} · {s.active ? 'Visible' : 'Hidden'}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleSlide(s)}
                    className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                      s.active
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-[#E8EBF0] bg-[#F7F8FA] text-[#6B7280]'
                    }`}
                  >
                    {s.active ? 'Active' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSlide({ ...s })}
                    className="p-2 text-[#172D45] hover:bg-[#F7F8FA] rounded-lg border border-[#E8EBF0] cursor-pointer"
                    title="Edit Banner"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSlide(s.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-[#E8EBF0] cursor-pointer"
                    title="Delete Banner"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. WEBSITE PAGES, POLICIES, FOOTER & SOCIAL LINKS CMS TAB
============================================================================ */
interface PagesTabProps {
  siteForm: SiteSettings;
  setSiteForm: React.Dispatch<React.SetStateAction<SiteSettings | null>>;
  onSave: (e: React.FormEvent) => Promise<void>;
}

export const AdminPagesTab: React.FC<PagesTabProps> = ({ siteForm, setSiteForm, onSave }) => {
  const pc = siteForm.page_content;
  const sl = siteForm.social_links;

  const updateContent = (key: keyof SiteSettings['page_content'], val: string) => {
    setSiteForm({
      ...siteForm,
      page_content: { ...pc, [key]: val },
    });
  };

  const updateSocial = (key: keyof SiteSettings['social_links'], val: string) => {
    setSiteForm({
      ...siteForm,
      social_links: { ...sl, [key]: val },
    });
  };

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#172D45]">About Us Page Content</h2>
            <p className="text-xs text-[#6B7280]">Customize bilingual About Merkato TV Shopping headline, intro, vision, mission, and shopping concept.</p>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save All Page Content</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">About Headline (English)</label>
            <input
              type="text"
              value={pc?.about_headline_en || ''}
              onChange={(e) => updateContent('about_headline_en', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">About Headline (Amharic)</label>
            <input
              type="text"
              value={pc?.about_headline_am || ''}
              onChange={(e) => updateContent('about_headline_am', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">About Intro Paragraph (English)</label>
            <textarea
              rows={3}
              value={pc?.about_intro_en || ''}
              onChange={(e) => updateContent('about_intro_en', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">About Intro Paragraph (Amharic)</label>
            <textarea
              rows={3}
              value={pc?.about_intro_am || ''}
              onChange={(e) => updateContent('about_intro_am', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Our Vision (English)</label>
            <textarea
              rows={2}
              value={pc?.about_vision_en || ''}
              onChange={(e) => updateContent('about_vision_en', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Our Vision (Amharic)</label>
            <textarea
              rows={2}
              value={pc?.about_vision_am || ''}
              onChange={(e) => updateContent('about_vision_am', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Our Mission (English)</label>
            <textarea
              rows={2}
              value={pc?.about_mission_en || ''}
              onChange={(e) => updateContent('about_mission_en', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Our Mission (Amharic)</label>
            <textarea
              rows={2}
              value={pc?.about_mission_am || ''}
              onChange={(e) => updateContent('about_mission_am', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Shopping Concept (English)</label>
            <textarea
              rows={2}
              value={pc?.about_concept_en || ''}
              onChange={(e) => updateContent('about_concept_en', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Shopping Concept (Amharic)</label>
            <textarea
              rows={2}
              value={pc?.about_concept_am || ''}
              onChange={(e) => updateContent('about_concept_am', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]"
            />
          </div>
        </div>
      </div>

      {/* Policies */}
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#172D45]">Store Policies (Delivery, Returns, Privacy & Terms)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Delivery Policy (EN)</label>
            <textarea rows={2} value={pc?.delivery_policy_en || ''} onChange={(e) => updateContent('delivery_policy_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Delivery Policy (AM)</label>
            <textarea rows={2} value={pc?.delivery_policy_am || ''} onChange={(e) => updateContent('delivery_policy_am', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Return & Exchange Policy (EN)</label>
            <textarea rows={2} value={pc?.return_policy_en || ''} onChange={(e) => updateContent('return_policy_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Return & Exchange Policy (AM)</label>
            <textarea rows={2} value={pc?.return_policy_am || ''} onChange={(e) => updateContent('return_policy_am', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Privacy Policy (EN)</label>
            <textarea rows={2} value={pc?.privacy_policy_en || ''} onChange={(e) => updateContent('privacy_policy_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Privacy Policy (AM)</label>
            <textarea rows={2} value={pc?.privacy_policy_am || ''} onChange={(e) => updateContent('privacy_policy_am', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Terms & Conditions (EN)</label>
            <textarea rows={2} value={pc?.terms_en || ''} onChange={(e) => updateContent('terms_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Terms & Conditions (AM)</label>
            <textarea rows={2} value={pc?.terms_am || ''} onChange={(e) => updateContent('terms_am', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
        </div>
      </div>

      {/* Footer & Social Links */}
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#172D45]">Footer Tagline & Official Social Media Channels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Footer Brand Summary (English)</label>
            <textarea rows={2} value={pc?.footer_tagline_en || ''} onChange={(e) => updateContent('footer_tagline_en', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Footer Brand Summary (Amharic)</label>
            <textarea rows={2} value={pc?.footer_tagline_am || ''} onChange={(e) => updateContent('footer_tagline_am', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Telegram Channel URL</label>
            <input type="url" value={sl?.telegram || ''} onChange={(e) => updateSocial('telegram', e.target.value)} placeholder="https://t.me/merkatotv" className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] font-mono text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Facebook Page URL</label>
            <input type="url" value={sl?.facebook || ''} onChange={(e) => updateSocial('facebook', e.target.value)} placeholder="https://facebook.com/merkatotv" className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] font-mono text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">TikTok Profile URL</label>
            <input type="url" value={sl?.tiktok || ''} onChange={(e) => updateSocial('tiktok', e.target.value)} placeholder="https://tiktok.com/@merkatotv" className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] font-mono text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">YouTube Channel URL</label>
            <input type="url" value={sl?.youtube || ''} onChange={(e) => updateSocial('youtube', e.target.value)} placeholder="https://youtube.com/@merkatotv" className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] font-mono text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Instagram Profile URL</label>
            <input type="url" value={sl?.instagram || ''} onChange={(e) => updateSocial('instagram', e.target.value)} placeholder="https://instagram.com/merkatotv" className="w-full px-3 py-2 rounded-lg border border-[#E8EBF0] font-mono text-xs" />
          </div>
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer inline-flex items-center gap-1.5"
        >
          <Check className="w-4 h-4" />
          <span>Save Website Pages & Social Links</span>
        </button>
      </div>
    </form>
  );
};

/* ============================================================================
   5. ETHIOPIAN DELIVERY ZONES & PAYMENTS TAB
============================================================================ */
interface DeliveryPaymentsTabProps {
  siteForm: SiteSettings;
  setSiteForm: React.Dispatch<React.SetStateAction<SiteSettings | null>>;
  onSave: (e: React.FormEvent) => Promise<void>;
}

export const AdminDeliveryPaymentsTab: React.FC<DeliveryPaymentsTabProps> = ({
  siteForm,
  setSiteForm,
  onSave,
}) => {
  const [newZone, setNewZone] = useState<DeliveryZone>({
    id: '',
    region: '',
    city: '',
    fee_etb: 200,
    estimated_days: '2-3 days',
    active: true,
  });

  const addZone = () => {
    if (!newZone.region.trim() || !newZone.city.trim()) return;
    const zone: DeliveryZone = {
      ...newZone,
      id: `zone-${Date.now()}`,
    };
    setSiteForm({
      ...siteForm,
      delivery_zones: [...siteForm.delivery_zones, zone],
    });
    setNewZone({ id: '', region: '', city: '', fee_etb: 200, estimated_days: '2-3 days', active: true });
  };

  const removeZone = (id: string) => {
    setSiteForm({
      ...siteForm,
      delivery_zones: siteForm.delivery_zones.filter((z) => z.id !== id),
    });
  };

  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#172D45] inline-flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#F7941D]" />
              <span>Ethiopian Delivery Zones & Shipping Fees ({siteForm.delivery_zones.length})</span>
            </h2>
            <p className="text-xs text-[#6B7280]">Add, edit, activate/pause regions & cities, and configure ETB delivery rates.</p>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Delivery & Payments</span>
          </button>
        </div>

        <div className="space-y-2">
          {siteForm.delivery_zones.map((z, idx) => (
            <div key={z.id} className="p-3 bg-[#F7F8FA] rounded-lg border border-[#E8EBF0] grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs">
              <input
                type="text"
                value={z.region}
                onChange={(e) => {
                  const copy = [...siteForm.delivery_zones];
                  copy[idx] = { ...copy[idx], region: e.target.value };
                  setSiteForm({ ...siteForm, delivery_zones: copy });
                }}
                placeholder="Region"
                className="md:col-span-3 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white font-semibold"
              />
              <input
                type="text"
                value={z.city}
                onChange={(e) => {
                  const copy = [...siteForm.delivery_zones];
                  copy[idx] = { ...copy[idx], city: e.target.value };
                  setSiteForm({ ...siteForm, delivery_zones: copy });
                }}
                placeholder="City / Subcity"
                className="md:col-span-3 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
              />
              <input
                type="number"
                min={0}
                value={z.fee_etb}
                onChange={(e) => {
                  const copy = [...siteForm.delivery_zones];
                  copy[idx] = { ...copy[idx], fee_etb: Number(e.target.value) };
                  setSiteForm({ ...siteForm, delivery_zones: copy });
                }}
                className="md:col-span-2 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white tabular-nums font-bold"
              />
              <input
                type="text"
                value={z.estimated_days}
                onChange={(e) => {
                  const copy = [...siteForm.delivery_zones];
                  copy[idx] = { ...copy[idx], estimated_days: e.target.value };
                  setSiteForm({ ...siteForm, delivery_zones: copy });
                }}
                placeholder="ETA"
                className="md:col-span-2 px-2.5 py-1.5 rounded border border-[#E8EBF0] bg-white"
              />
              <div className="md:col-span-2 flex items-center justify-end gap-2">
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={z.active}
                    onChange={(e) => {
                      const copy = [...siteForm.delivery_zones];
                      copy[idx] = { ...copy[idx], active: e.target.checked };
                      setSiteForm({ ...siteForm, delivery_zones: copy });
                    }}
                    className="accent-[#F7941D]"
                  />
                  <span>Active</span>
                </label>
                <button
                  type="button"
                  onClick={() => removeZone(z.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  title="Delete Zone"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E8EBF0] grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
          <input
            type="text"
            value={newZone.region}
            onChange={(e) => setNewZone({ ...newZone, region: e.target.value })}
            placeholder="Region (e.g. Oromia)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <input
            type="text"
            value={newZone.city}
            onChange={(e) => setNewZone({ ...newZone, city: e.target.value })}
            placeholder="City (e.g. Bishoftu)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <input
            type="number"
            min={0}
            value={newZone.fee_etb}
            onChange={(e) => setNewZone({ ...newZone, fee_etb: Number(e.target.value) })}
            placeholder="Fee (ETB)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0] tabular-nums"
          />
          <input
            type="text"
            value={newZone.estimated_days}
            onChange={(e) => setNewZone({ ...newZone, estimated_days: e.target.value })}
            placeholder="ETA (e.g. 1-2 days)"
            className="px-3 py-2 rounded-lg border border-[#E8EBF0]"
          />
          <button
            type="button"
            onClick={addZone}
            className="px-3 py-2 rounded-lg bg-[#172D45] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Zone</span>
          </button>
        </div>
      </div>

      {/* Ethiopian Payment Methods */}
      <div className="bg-white border border-[#E8EBF0] rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#172D45]">Ethiopian Payment Methods & Checkout Instructions</h3>
        <div className="space-y-3">
          {siteForm.payment_providers.map((prov, idx) => (
            <div key={prov.id} className="p-4 bg-[#F7F8FA] rounded-lg border border-[#E8EBF0] space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-[#172D45]">{prov.name} ({prov.name_am})</span>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={prov.enabled}
                      onChange={(e) => {
                        const copy = [...siteForm.payment_providers];
                        copy[idx] = { ...copy[idx], enabled: e.target.checked };
                        setSiteForm({ ...siteForm, payment_providers: copy });
                      }}
                      className="accent-[#F7941D]"
                    />
                    <span>Enabled at Checkout</span>
                  </label>
                  {prov.id !== 'cod' && (
                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                      <input
                        type="checkbox"
                        checked={prov.configured}
                        onChange={(e) => {
                          const copy = [...siteForm.payment_providers];
                          copy[idx] = { ...copy[idx], configured: e.target.checked };
                          setSiteForm({ ...siteForm, payment_providers: copy });
                        }}
                        className="accent-[#F7941D]"
                      />
                      <span>Gateway API Configured</span>
                    </label>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={prov.instructions_en}
                  onChange={(e) => {
                    const copy = [...siteForm.payment_providers];
                    copy[idx] = { ...copy[idx], instructions_en: e.target.value };
                    setSiteForm({ ...siteForm, payment_providers: copy });
                  }}
                  placeholder="Checkout Instructions (EN)"
                  className="px-3 py-1.5 rounded border border-[#E8EBF0] bg-white"
                />
                <input
                  type="text"
                  value={prov.instructions_am}
                  onChange={(e) => {
                    const copy = [...siteForm.payment_providers];
                    copy[idx] = { ...copy[idx], instructions_am: e.target.value };
                    setSiteForm({ ...siteForm, payment_providers: copy });
                  }}
                  placeholder="Checkout Instructions (AM)"
                  className="px-3 py-1.5 rounded border border-[#E8EBF0] bg-white"
                />
              </div>
            </div>
          ))}
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg bg-[#F7941D] hover:bg-[#E87500] text-white text-sm font-bold cursor-pointer"
        >
          Save All Delivery & Payment Rules
        </button>
      </div>
    </form>
  );
};
