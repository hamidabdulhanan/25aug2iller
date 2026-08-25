// Signature visual motif: a charred, hand-torn crust edge used in
// place of a plain straight rule between key homepage sections.
export default function CrustDivider({ flip = false }) {
  return (
    <svg
      viewBox="0 0 1200 28"
      preserveAspectRatio="none"
      className={`crust-divider ${flip ? 'rotate-180' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M0,0 L0,14 Q30,26 60,12 Q90,2 120,16 Q150,27 180,10 Q210,0 240,15 Q270,26 300,11 Q330,1 360,14 Q390,25 420,12 Q450,2 480,16 Q510,27 540,10 Q570,0 600,15 Q630,26 660,11 Q690,1 720,14 Q750,25 780,12 Q810,2 840,16 Q870,27 900,10 Q930,0 960,15 Q990,26 1020,11 Q1050,1 1080,14 Q1110,25 1140,12 Q1170,2 1200,15 L1200,0 Z"
        fill="currentColor"
      />
    </svg>
  )
}
