import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Card from '../ui/Card'
import ImageWithFallback from '../ui/ImageWithFallback'
import { getActiveTeamMembers } from '../../services/teamService'

export default function TeamSection() {
  const [teamMembers, setTeamMembers] = useState([])

  useEffect(() => {
    getActiveTeamMembers().then(setTeamMembers).catch(() => setTeamMembers([]))
  }, [])

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <SectionHeading eyebrow="Behind The Counter" title="Meet The Team" align="center" />
      {teamMembers.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 text-center py-10 border border-dashed border-charcoal-700 rounded-2xl">
          <Users size={26} className="text-amber-500" />
          <p className="text-cream-300 text-sm max-w-sm">
            Team profiles coming soon.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {teamMembers.map((member) => (
            <Card key={member.id} className="p-5 text-center flex flex-col items-center gap-3">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-charcoal-700">
                <ImageWithFallback
                  src={member.photo}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-cream-50 font-semibold text-sm">{member.name}</h3>
                <p className="text-amber-500 text-xs mt-0.5">{member.designation}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}
