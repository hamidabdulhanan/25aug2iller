import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, UtensilsCrossed } from 'lucide-react'
import { getAllItems, addItem, updateItem, deleteItem } from '../../services/menuService'
import { getAllCategories } from '../../services/categoryService'
import { formatCurrency } from '../../utils/formatCurrency'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import MenuItemFormModal from '../../components/admin/MenuItemFormModal'

export default function AdminMenuPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [editingItem, setEditingItem] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const refresh = () => {
    getAllItems().then(setItems).catch(() => setItems([]))
  }

  useEffect(() => {
    refresh()
  }, [])

  useEffect(() => {
    getAllCategories().then(setCategories).catch(() => setCategories([]))
  }, [])

  const categoryName = (id) => categories.find((c) => c.id === id)?.name || id

  const handleAddClick = () => {
    setEditingItem(null)
    setShowForm(true)
  }

  const handleEditClick = (item) => {
    setEditingItem(item)
    setShowForm(true)
  }

  const handleSave = async (formData) => {
    if (editingItem) {
      await updateItem(editingItem.id, formData)
    } else {
      await addItem(formData)
    }
    setShowForm(false)
    refresh()
  }

  const confirmDelete = async () => {
    await deleteItem(deleteTarget.id)
    setDeleteTarget(null)
    refresh()
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl text-cream-50 mb-1">Menu Items</h1>
          <p className="text-cream-500 text-sm">{items.length} item{items.length === 1 ? '' : 's'}</p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus size={16} /> Add Item
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-20 border border-dashed border-charcoal-700 rounded-2xl">
          <UtensilsCrossed size={28} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No menu items yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Card key={item.id} className="p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-cream-50 font-semibold text-sm">{item.name}</h3>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleEditClick(item)}
                    aria-label={`Edit ${item.name}`}
                    className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-charcoal-700 text-cream-300"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.name}`}
                    className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-charcoal-700 text-cream-300 hover:text-error-500"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <p className="text-cream-500 text-xs line-clamp-2">{item.description}</p>
              <div className="flex items-center justify-between mt-1">
                <Badge variant="neutral">{categoryName(item.categoryId)}</Badge>
                <span className="text-amber-500 text-sm font-semibold">
                  {formatCurrency(item.basePrice)}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                {item.isBestseller && <Badge variant="bestseller">Bestseller</Badge>}
                <Badge variant={item.status === 'active' ? 'success' : 'error'}>
                  {item.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <MenuItemFormModal
          initialItem={editingItem}
          onSave={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/80 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm p-6">
            <h3 className="text-cream-50 font-semibold mb-2">Delete "{deleteTarget.name}"?</h3>
            <p className="text-cream-500 text-sm mb-5">This can't be undone.</p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="danger" className="flex-1" onClick={confirmDelete}>
                Delete
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}