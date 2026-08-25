import { useEffect, useState } from 'react'
import { Plus, Trash2, Pencil, Users } from 'lucide-react'
import { getAllTeamMembers, addTeamMember, updateTeamMember, deleteTeamMember } from '../../services/teamService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import ImageWithFallback from '../../components/ui/ImageWithFallback'
import ImageUploader from '../../components/admin/ImageUploader'

const EMPTY_FORM = { name: '', designation: '', photo: '', sortOrder: 0, status: 'active' }

export default function AdminTeamPage() {
  const [members, setMembers] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const refresh = () => getAllTeamMembers().then(setMembers).catch(() => setMembers([]))

  useEffect(() => {
    refresh()
  }, [])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (member) => {
    setForm(member)
    setEditingId(member.id)
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editingId) {
      await updateTeamMember(editingId, form)
    } else {
      await addTeamMember(form)
    }
    setShowForm(false)
    refresh()
  }

  const handleDelete = async (id) => {
    await deleteTeamMember(id)
    refresh()
  }

  const toggleStatus = async (member) => {
    await updateTeamMember(member.id, { ...member, status: member.status === 'active' ? 'inactive' : 'active' })
    refresh()
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
        <h1 className="font-display text-2xl text-cream-50">Team</h1>
        <Button onClick={openAdd}>
          <Plus size={16} /> Add Member
        </Button>
      </div>
      <p className="text-cream-500 text-sm mb-6">Shown on the public About page under "Meet The Team".</p>

      {members.length === 0 ? (
        <div className="flex flex-col items-center gap-3 text-center py-16 border border-dashed border-charcoal-700 rounded-2xl">
          <Users size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm">No team members added yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <Card key={member.id} className="p-4 flex items-center gap-3">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-charcoal-700 shrink-0">
                <ImageWithFallback src={member.photo} alt={member.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-cream-50 font-semibold text-sm truncate">{member.name}</p>
                <p className="text-amber-500 text-xs truncate">{member.designation}</p>
                <button onClick={() => toggleStatus(member)} className="mt-1">
                  <Badge variant={member.status === 'active' ? 'success' : 'neutral'}>{member.status}</Badge>
                </button>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <button onClick={() => openEdit(member)} className="text-cream-500 hover:text-amber-500" aria-label="Edit">
                  <Pencil size={14} />
                </button>
                <button onClick={() => handleDelete(member.id)} className="text-cream-500 hover:text-error-500" aria-label="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/80 flex items-center justify-center p-4">
          <div className="bg-charcoal-800 border border-charcoal-700 rounded-2xl w-full max-w-md p-6">
            <h2 className="font-display text-xl text-cream-50 mb-5">
              {editingId ? 'Edit Team Member' : 'Add Team Member'}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">Name</label>
                <input
                  required
                  value={form.name}
                  onChange={set('name')}
                  className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="text-cream-100 text-sm font-medium mb-1.5 block">Designation</label>
                <input
                  required
                  value={form.designation}
                  onChange={set('designation')}
                  placeholder="e.g. Head Chef"
                  className="w-full bg-charcoal-900 border border-charcoal-700 rounded-xl px-4 py-2.5 text-sm text-cream-100 focus:border-amber-500 outline-none"
                />
              </div>
              <ImageUploader
                value={form.photo}
                onChange={(url) => setForm({ ...form, photo: url })}
                folder="team"
                label="Photo"
              />
              <div className="flex gap-3 mt-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  {editingId ? 'Save' : 'Add'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}