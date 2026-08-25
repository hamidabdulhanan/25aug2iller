import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative">
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cream-500" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search the menu..."
        aria-label="Search the menu"
        className="w-full bg-charcoal-800 border border-charcoal-700 rounded-full pl-11 pr-4 py-3 text-sm text-cream-100 placeholder:text-cream-500 focus:border-amber-500 outline-none"
      />
    </div>
  )
}
