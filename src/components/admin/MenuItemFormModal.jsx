import { useEffect, useState } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import ImageUploader from './ImageUploader'
import { getAllCategories } from '../../services/categoryService'

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  description: '',
  image: '',
  basePrice: '',
  isBestseller: false,
  status: 'active',
  sizes: [],
}

export default function MenuItemFormModal({ initialItem, onSave, onClose }) {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(
    initialItem
      ? { ...initialItem, sizes: initialItem.sizes || [] }
      : EMPTY_FORM
  )

  useEffect(() => {
    getAllCategories().then((cats) => {
      setCategories(cats)
      if (!initialItem && cats[0]) {
        setForm((f) => (f.categoryId ? f : { ...f, categoryId: cats[0].id }))
      }
    })
  }, [initialItem])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const addSizeRow = () =>
    setForm({
      ...form,
      sizes: [...form.sizes, { id: `size-${Date.now()}`, label: '', priceDelta: 0 }],
    })

  const updateSizeRow = (index, field, value) => {
    const sizes = [...form.sizes]
    sizes[index] = { ...sizes[index], [field]: field === 'priceDelta' ? Number(value) : value }
    setForm({ ...form, sizes })
  }

  const removeSizeRow = (index) => {
    setForm({ ...form, sizes: form.sizes.filter((_, i) => i !== index) })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      ...form,
      basePrice: Number(form.basePrice),
      sizes: form.sizes.length > 0 ? form.sizes : undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-charcoal-950/80 flex items-center justify-center p-4">
      <div className="bg-charcoal-800 border border-charcoal-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl text-cream-50">
            {initialItem ? 'Edit Item' : 'Add Menu Item'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-charcoal-700">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-cream-100 text-sm font-medium mb-1.5 block">Name</label>
            <input
              required
              value={form.name}
              onChange={set('name')}
              className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-3.5 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />
          </div>

          <div>
            <label className="text-cream-100 text-sm font-medium mb-1.5 block">Category</label>
            <select
              value={form.categoryId}
              onChange={set('categoryId')}
              className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-3.5 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-cream-100 text-sm font-medium mb-1.5 block">Description</label>
            <textarea
              required
              rows={2}
              value={form.description}
              onChange={set('description')}
              className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-3.5 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none resize-none"
            />
          </div>

          <ImageUploader
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="menu"
            label="Item Photo"
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-cream-100 text-sm font-medium mb-1.5 block">Base Price (Rs)</label>
              <input
                required
                type="number"
                min="0"
                value={form.basePrice}
                onChange={set('basePrice')}
                className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-3.5 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label className="text-cream-100 text-sm font-medium mb-1.5 block">Status</label>
              <select
                value={form.status}
                onChange={set('status')}
                className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-3.5 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-cream-100">
            <input
              type="checkbox"
              checked={form.isBestseller}
              onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
              className="accent-amber-500 w-4 h-4"
            />
            Mark as Bestseller
          </label>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-cream-100 text-sm font-medium">
                Sizes <span className="text-cream-500 font-normal">(optional — for pizzas)</span>
              </label>
              <button
                type="button"
                onClick={addSizeRow}
                className="text-amber-500 text-xs font-semibold flex items-center gap-1"
              >
                <Plus size={14} /> Add Size
              </button>
            </div>
            {form.sizes.length > 0 && (
              <div className="flex flex-col gap-2">
                {form.sizes.map((size, i) => (
                  <div key={size.id} className="flex items-center gap-2">
                    <input
                      placeholder="Label (e.g. Large)"
                      value={size.label}
                      onChange={(e) => updateSizeRow(i, 'label', e.target.value)}
                      className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-lg px-3 py-2 text-xs text-cream-100 focus:border-amber-500 outline-none"
                    />
                    <input
                      type="number"
                      placeholder="+Price"
                      value={size.priceDelta}
                      onChange={(e) => updateSizeRow(i, 'priceDelta', e.target.value)}
                      className="w-24 bg-charcoal-900 border border-charcoal-700 rounded-lg px-3 py-2 text-xs text-cream-100 focus:border-amber-500 outline-none"
                    />
                    <button type="button" onClick={() => removeSizeRow(i)} className="text-cream-500 hover:text-error-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {initialItem ? 'Save Changes' : 'Add Item'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
