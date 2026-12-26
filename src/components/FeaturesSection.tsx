import { motion } from 'framer-motion'
import Marquee from './Marquee'

const COLUMNS = [
  {
    num: '01',
    title: 'Product & Scope',
    desc: 'Real workflows, fixed quotes, zero fluff',
    items: [
      'Discovery & Fixed-Scope Proposal',
      'Customer Retention & Loyalty Flows',
      'Multi-Role Ops & RBAC Planning',
      'Offline-First & Zero-Install UX',
      'Weekly Milestones & Live Demos',
    ],
  },
  {
    num: '02',
    title: 'Design & UI',
    desc: 'Fast, clean interfaces built to convert',
    items: [
      'Mobile PWAs & Web Wallet Cards',
      'Owner Dashboards & Retention CRMs',
      'Staff PIN & Browser QR Scanner UIs',
      'Custom Brand Systems & Print QRs',
      'Clickable Prototypes Before Code',
    ],
  },
  {
    num: '03',
    title: 'Engineering',
    desc: 'The exact stack powering Loyino',
    items: [
      'Multi-Tenant SaaS (Supabase + RLS)',
      'Apple & Google Wallet Pass Systems',
      'Native Web Push & Automated Emails',
      'IndexedDB, Magic Links & Passkeys',
      'eSewa, Khalti & Custom REST APIs',
    ],
  },
  {
    num: '04',
    title: 'Security & Care',
    desc: 'Production operations, not handoffs',
    items: [
      'Cloudflare Turnstile & Rate Limits',
      'Cryptographic Checks & Audit Logs',
      'JSON Backup Snapshots & Recovery',
      'Vercel Edge Deploys & Monitoring',
      'Direct WhatsApp & Dev Support',
    ],
  },
]

const MARQUEE_ITEMS = [
  { name: 'Area of', outline: false },
  { name: 'expertise', outline: true },
  { name: 'Area of', outline: false },
  { name: 'expertise', outline: true },
  { name: 'Area of', outline: false },
  { name: 'expertise', outline: true },
]

const FeaturesSection = () => {
  return (
    <section
      id="features"
      aria-labelledby="expertise-heading"
      className="py-20 md:py-28 bg-[#050505] relative overflow-hidden border-t border-white/10"
    >
      <h2 id="expertise-heading" className="sr-only">
        Area of expertise
      </h2>

      {/* Infinite Marquee Banner */}
      <div className="border-y border-white/10 py-6 md:py-9 mb-14 md:mb-20 bg-white/[0.015] marquee-container">
        <Marquee items={MARQUEE_ITEMS} speed="normal" />
      </div>

      {/* 4-Column Expertise Matrix */}
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-8 lg:gap-12">
          {COLUMNS.map((col, i) => (
            <motion.div
              key={col.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col border-t border-white/15 pt-6 group"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs text-white/55 tracking-widest">{col.num}</span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-white/45 group-hover:text-white/80 transition-colors">
                  Domain
                </span>
              </div>

              <h3 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-tight text-white mb-2">
                {col.title}
              </h3>
              <p className="text-xs text-white/65 font-mono mb-7 leading-relaxed">
                {col.desc}
              </p>

              <ul className="space-y-3 mt-auto">
                {col.items.map((item) => (
                  <li
                    key={item}
                    className="text-white/80 text-sm md:text-[15px] font-light hover:text-white hover:translate-x-1 transition-all duration-200 cursor-default flex items-center gap-2.5"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition-colors shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection
