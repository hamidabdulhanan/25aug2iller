import { useEffect, useState } from 'react'
import { Plus, Trash2, Table2 } from 'lucide-react'
import { getTables, addTable, removeTable } from '../../services/tableService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'

export default function AdminTablesPage() {
  const [tables, setTables] = useState([])
  const [customNumber, setCustomNumber] = useState('')
  const [error, setError] = useState('')

  const refresh = () => getTables().then(setTables).catch(() => setTables([]))

  useEffect(() => {
    refresh()
  }, [])

  const handleAddNext = async () => {
    setError('')
    const result = await addTable()
    if (result.error) setError(result.error)
    refresh()
  }

  const handleAddCustom = async (e) => {
    e.preventDefault()
    setError('')
    const num = Number(customNumber)
    if (!num || num < 1) {
      setError('Enter a valid table number.')
      return
    }
    const result = await addTable(num)
    if (result.error) {
      setError(result.error)
    } else {
      setCustomNumber('')
    }
    refresh()
  }

  const handleRemove = async (num) => {
    await removeTable(num)
    refresh()
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-cream-50 mb-1">Dine-In Tables</h1>
      <p className="text-cream-500 text-sm mb-6">
        {tables.length} table{tables.length === 1 ? '' : 's'} configured. Customers can only
        select a table number from this list at checkout.
      </p>

      <Card className="p-5 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <Button onClick={handleAddNext} className="shrink-0">
            <Plus size={16} /> Add Next Table
          </Button>
          <form onSubmit={handleAddCustom} className="flex gap-2 flex-1">
            <input
              type="number"
              min="1"
              value={customNumber}
              onChange={(e) => setCustomNumber(e.target.value)}
              placeholder="Or enter a specific table number"
              className="flex-1 bg-charcoal-900 border border-charcoal-700 rounded-full px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
            />
            <Button type="submit" variant="secondary">Add</Button>
          </form>
        </div>
        {error && <p className="text-error-500 text-xs mt-3">{error}</p>}
      </Card>

      {tables.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
          <Table2 size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm">
            No tables added yet — the Dine In option won't be usable at checkout until you add some.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3">
          {tables.map((num) => (
            <Card key={num} className="p-4 flex flex-col items-center gap-2">
              <span className="font-display text-xl text-cream-50">{num}</span>
              <button
                onClick={() => handleRemove(num)}
                aria-label={`Remove table ${num}`}
                className="text-cream-500 hover:text-error-500"
              >
                <Trash2 size={14} />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}