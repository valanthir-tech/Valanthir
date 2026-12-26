import { motion } from 'framer-motion'
import Marquee from './Marquee'

const CRAFT_ROWS = [
  [
    { name: 'Discovery', subtitle: 'Scope & fixed quote', outline: false },
    { name: 'Product Design', subtitle: 'Figma to prototype', outline: true },
    { name: 'UX & UI', subtitle: 'Flows, screens, states', outline: false },
    { name: 'Design Systems', subtitle: 'Tokens & components', outline: true },
    { name: 'Brand & Identity', subtitle: 'Marks, type, color', outline: false },
    { name: 'Prototyping', subtitle: 'Clickable in 1 week', outline: true },
  ],
  [
    { name: 'Web Platforms', subtitle: 'React, Next.js, Vite', outline: false },
    { name: 'iOS & Android', subtitle: 'Native & store-ready', outline: true },
    { name: 'APIs & Integrations', subtitle: 'Payments, data, auth', outline: false },
    { name: 'Dashboards', subtitle: 'Operations at a glance', outline: true },
    { name: 'AI Integration', subtitle: 'Where it earns its place', outline: false },
    { name: 'Security Review', subtitle: 'Access, data, audits', outline: true },
  ],
  [
    { name: 'Cloud & Deploys', subtitle: 'Vercel, AWS, Supabase', outline: false },
    { name: 'Automated Backups', subtitle: 'Tested, not assumed', outline: true },
    { name: 'Monitoring', subtitle: 'We see it before you do', outline: false },
    { name: 'Care Plans', subtitle: 'Monthly, simple SLAs', outline: true },
    { name: 'Store Publishing', subtitle: 'Listings & approval', outline: false },
    { name: 'Direct Support', subtitle: 'A developer on call', outline: true },
  ],
]

const HowWeWorkSection = () => {
  return (
    <section
      id="process"
      aria-labelledby="craft-heading"
      className="py-20 md:py-28 relative bg-[#050505] overflow-hidden border-t border-white/10"
    >
      {/* Editorial Header */}
      <div className="container mx-auto px-6 max-w-7xl mb-14 md:mb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl"
        >
          <span className="eyebrow block mb-5">Execution &amp; Methodology</span>
          <h2
            id="craft-heading"
            className="text-6xl sm:text-7xl md:text-8xl lg:text-[8.5rem] font-bold uppercase tracking-tighter leading-[0.86] font-display select-none"
          >
            <span className="block">Our</span>
            <span className="block text-outline hover:text-white transition-all duration-500 cursor-default">
              craft
            </span>
          </h2>
          <p className="text-white/75 text-base sm:text-lg md:text-xl font-light mt-7 max-w-2xl leading-relaxed">
            <strong className="text-white font-medium">Building well</strong> to ship better.
            A specialized studio in Kathmandu, committed to honest collaborations in a{' '}
            <strong className="text-white font-medium">remote-first</strong> cadence, scaling to
            what <strong className="text-white font-medium">each project genuinely needs</strong>.
          </p>
        </motion.div>
      </div>

      {/* 3 Counter-scrolling Kinetic Rows */}
      <div className="space-y-4 md:space-y-5 marquee-container">
        {CRAFT_ROWS.map((row, i) => (
          <div key={i} className="border-y border-white/[0.08] py-3.5 md:py-5 bg-white/[0.015]">
            <Marquee
              items={row}
              reverse={i === 1}
              speed={i === 1 ? 'slow' : 'normal'}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

export default HowWeWorkSection
