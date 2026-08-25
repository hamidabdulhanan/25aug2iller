import { business } from '../../data/business'

export default function HoursTable() {
  return (
    <table className="w-full text-sm">
      <tbody>
        {business.hours.table.map((row) => (
          <tr key={row.days} className="border-b border-charcoal-700/60 last:border-0">
            <td className="py-3 text-cream-100 font-medium">{row.days}</td>
            <td className="py-3 text-cream-500 text-right">{row.time}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
