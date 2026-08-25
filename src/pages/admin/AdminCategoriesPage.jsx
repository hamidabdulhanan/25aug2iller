import { useEffect, useState } from 'react'
import { Plus, Trash2, Pencil, Check, X, Tag } from 'lucide-react'
import { getAllCategories, addCategory, updateCategory, deleteCategory } from '../../services/categoryService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')

  const refresh = () => {
    getAllCategories().then(setCategories).catch(() => setCategories([]))
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) return
    try {
      await addCategory(name.trim())
      setName('')
      refresh()
    } catch {
      setError('Could not add category — please try again.')
    }
  }

  const startEdit = (cat) => {
    setEditingId(cat.id)
    setEditingName(cat.name)
  }

  const saveEdit = async () => {
    if (!editingName.trim()) return
    await updateCategory(editingId, editingName.trim())
    setEditingId(null)
    refresh()
  }

  const handleDelete = async (id) => {
    await deleteCategory(id)
    refresh()
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Menu Categories</h1>
      <p className="text-cream-500 text-sm mb-6">
        Shown as filter pills on the public Menu page and in the category dropdown when adding a
        menu item.
      </p>

      <Card className="p-5 mb-6">
        <form onSubmit={handleAdd} className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Soft Drinks, Wraps, Deals"
            className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-full px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
          />
          <Button type="submit" className="shrink-0">
            <Plus size={16} /> Add Category
          </Button>
        </form>
        {error && <p className="text-error-500 text-xs mt-3">{error}</p>}
      </Card>

      {categories.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
          <Tag size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No categories yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <Card key={cat.id} className="p-3.5 flex items-center justify-between gap-3">
              {editingId === cat.id ? (
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  autoFocus
                  className="flex-1 bg-charcoal-900 border border-amber-500 rounded-full px-3.5 py-1.5 text-sm text-cream-100 outline-none"
                />
              ) : (
                <span className="text-cream-100 text-sm font-medium">{cat.name}</span>
              )}
              <div className="flex items-center gap-3 shrink-0">
                {editingId === cat.id ? (
                  <>
                    <button onClick={saveEdit} className="text-success-500 hover:brightness-110" aria-label="Save">
                      <Check size={16} />
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-cream-500 hover:text-cream-100" aria-label="Cancel">
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit(cat)} className="text-cream-500 hover:text-amber-500" aria-label="Edit">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(cat.id)} className="text-cream-500 hover:text-error-500" aria-label="Delete">
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}