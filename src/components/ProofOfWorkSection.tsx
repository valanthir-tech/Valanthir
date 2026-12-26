import { motion } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, Sparkles, Layers } from 'lucide-react'

const ProofOfWorkSection = () => {
  return (
    <section
      id="works"
      aria-labelledby="works-heading"
      className="py-20 md:py-32 bg-[#050505] relative overflow-hidden border-t border-white/10"
    >
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 md:mb-20 max-w-4xl"
        >
          <span className="eyebrow block mb-5">Selected Deployments</span>
          <h2
            id="works-heading"
            className="text-5xl sm:text-7xl md:text-8xl lg:text-[8.5rem] font-bold uppercase tracking-tighter leading-[0.86] font-display select-none"
          >
            <span className="block">Proof of</span>
            <span className="block text-outline hover:text-white transition-all duration-500 cursor-default">
              work
            </span>
          </h2>
          <p className="text-white/75 text-base sm:text-lg md:text-xl font-light mt-6 max-w-2xl leading-relaxed">
            We don&apos;t just build client prototypes—we launch and maintain real, production-grade
            software running on modern distributed architectures.
          </p>
        </motion.div>

        {/* Case Studies Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
          {/* Card 1: Loyino (High-Contrast Editorial Light Card) */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="group flex"
          >
            <a
              href="https://loyino.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Loyino digital loyalty platform (opens in new tab)"
              className="w-full bg-[#FAFAFA] text-[#050505] rounded-3xl p-7 sm:p-10 flex flex-col justify-between min-h-[380px] sm:min-h-[420px] transition-all duration-300 hover:-translate-y-1.5 shadow-[0_20px_60px_rgba(255,255,255,0.06)] focus-ring"
            >
              <div>
                {/* Header Meta */}
                <div className="flex items-start justify-between gap-3 border-b border-black/10 pb-5 mb-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-black/[0.06] border border-black/15 text-black/85 font-semibold whitespace-nowrap">
                      01 · Proprietary SaaS
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-900 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300 font-semibold whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" aria-hidden="true" />
                      Live in Nepal
                    </span>
                  </div>
                  <span
                    className="w-11 h-11 shrink-0 rounded-full border border-black/15 flex items-center justify-center text-black group-hover:bg-black group-hover:text-white transition-all duration-300"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  </span>
                </div>

                {/* Title & Copy */}
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
                  <h3 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-black">
                    Loyino
                  </h3>
                  <span className="text-black/60 text-xs sm:text-sm font-mono tracking-tight font-medium">
                    · Digital Loyalty &amp; Stamps
                  </span>
                </div>

                <p className="text-black/80 text-base sm:text-lg font-normal leading-relaxed max-w-lg mb-8">
                  Nepal&apos;s digital loyalty operating system for cafes, salons, and retail.
                  Replaces paper punch cards with browser PWAs, Apple &amp; Google Wallet passes, a
                  phone-camera cashier scanner, Web Push broadcasts, and an owner retention CRM.
                </p>
              </div>

              {/* Bottom Feature Strip */}
              <div className="pt-5 border-t border-black/10 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono text-black/80">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-black/70 shrink-0" aria-hidden="true" />
                    <span>Web &amp; Wallet passes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-black/70 shrink-0" aria-hidden="true" />
                    <span>QR cashier scanner</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-black/70 shrink-0" aria-hidden="true" />
                    <span>Push &amp; cohort CRM</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-black/60 group-hover:text-black transition-colors">
                  <span>loyino.com</span>
                  <span className="font-semibold">Explore product →</span>
                </div>
              </div>
            </a>
          </motion.div>

          {/* Card 2: Custom Digital Platforms (Dark Editorial Card — Full Clickable) */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="group flex"
          >
            <a
              href="#contact"
              aria-label="Inquire about building a custom digital platform with Valanthir"
              className="w-full bg-neutral-950/90 text-white rounded-3xl p-7 sm:p-10 flex flex-col justify-between min-h-[380px] sm:min-h-[420px] border border-white/15 hover:border-white/40 transition-all duration-300 hover:-translate-y-1.5 backdrop-blur-xl focus-ring"
            >
              <div>
                {/* Header Meta */}
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-5 mb-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-white/[0.08] border border-white/15 text-white/85 font-semibold whitespace-nowrap">
                      02 · Bespoke Systems
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-amber-200 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/25 font-semibold whitespace-nowrap">
                      <Sparkles className="w-3 h-3 text-amber-300" aria-hidden="true" />
                      Client Solutions
                    </span>
                  </div>
                  <span
                    className="w-11 h-11 shrink-0 rounded-full border border-white/25 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all duration-300"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  </span>
                </div>

                {/* Title & Copy */}
                <div className="mb-4">
                  <h3 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-white">
                    Custom Platforms
                  </h3>
                </div>

                <p className="text-white/75 text-base sm:text-lg font-light leading-relaxed max-w-lg mb-8">
                  End-to-end bespoke web architectures, custom operations dashboards, and
                  multi-tenant cloud backends designed to replace clunky legacy software with
                  lightning-fast digital experiences.
                </p>
              </div>

              {/* Bottom Feature Strip */}
              <div className="pt-5 border-t border-white/10 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono text-white/75">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-white/60 shrink-0" aria-hidden="true" />
                    <span>Enterprise grade</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-white/60 shrink-0" aria-hidden="true" />
                    <span>Real-time sync</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-white/60 shrink-0" aria-hidden="true" />
                    <span>Role-based auth</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-white/60 group-hover:text-white transition-colors">
                  <span>Bespoke engagement</span>
                  <span className="font-semibold">Discuss your build →</span>
                </div>
              </div>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default ProofOfWorkSection
