import { useEffect, useState } from 'react'
import { Plus, Users, X } from 'lucide-react'
import {
  getAllEmployees,
  addEmployee,
  updateEmployeeRole,
  setEmployeeStatus,
  EMPLOYEE_ROLES,
} from '../../services/employeeService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'

const ROLE_LABEL = Object.fromEntries(EMPLOYEE_ROLES.map((r) => [r.value, r.label]))

const EMPTY_FORM = { name: '', email: '', phone: '', password: '', role: EMPLOYEE_ROLES[0].value }

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const refresh = () =>
    getAllEmployees()
      .then(setEmployees)
      .catch(() => setEmployees([]))
      .finally(() => setLoading(false))

  useEffect(() => {
    refresh()
  }, [])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setError('')
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setSubmitting(true)
    const result = await addEmployee(form)
    setSubmitting(false)
    if (!result.success) {
      setError(result.error || 'Could not create the employee account.')
      return
    }
    setShowForm(false)
    refresh()
  }

  const handleRoleChange = async (id, role) => {
    await updateEmployeeRole(id, role)
    refresh()
  }

  const toggleStatus = async (employee) => {
    await setEmployeeStatus(employee.id, employee.status === 'active' ? 'suspended' : 'active')
    refresh()
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
        <h1 className="font-display text-2xl text-cream-50">Employees</h1>
        <Button onClick={openAdd}>
          <Plus size={16} /> Add New Employee
        </Button>
      </div>
      <p className="text-cream-500 text-sm mb-6">
        Create staff logins and assign roles — each employee only sees the admin sections their
        role allows. Only you (Owner) can manage this page.
      </p>

      {loading ? (
        <p className="text-cream-500 text-sm py-10">Loading…</p>
      ) : employees.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
          <Users size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No employees added yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {employees.map((employee) => (
            <Card key={employee.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-cream-50 font-semibold text-sm">{employee.name || 'Unnamed'}</p>
                {employee.phone && <p className="text-cream-500 text-xs mt-0.5">{employee.phone}</p>}
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={employee.role}
                  onChange={(e) => handleRoleChange(employee.id, e.target.value)}
                  className="bg-charcoal-800 border border-charcoal-700 rounded-full px-3 py-1.5 text-xs text-cream-100 focus:border-amber-500 outline-none"
                >
                  {EMPLOYEE_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <button onClick={() => toggleStatus(employee)}>
                  <Badge variant={employee.status === 'active' ? 'success' : 'neutral'}>
                    {employee.status === 'active' ? 'Active' : 'Suspended'}
                  </Badge>
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/80 flex items-center justify-center p-4">
          <div className="bg-charcoal-800 border border-charcoal-700 rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl text-cream-50">Add New Employee</h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-full text-cream-300 hover:bg-charcoal-700"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={set('name')}
                  className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={set('email')}
                  className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">Phone</label>
                <input
                  value={form.phone}
                  onChange={set('phone')}
                  className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">
                  Password <span className="text-cream-500 font-normal">(min. 6 characters)</span>
                </label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={set('password')}
                  className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">Role</label>
                <select
                  value={form.role}
                  onChange={set('role')}
                  className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                >
                  {EMPLOYEE_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {error && <p className="text-error-500 text-xs">{error}</p>}

              <div className="flex gap-3 mt-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Login'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}