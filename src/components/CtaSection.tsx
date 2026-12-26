import { motion } from 'framer-motion'
import { ArrowUpRight, Clock, ShieldCheck, Mail } from 'lucide-react'

const CtaSection = () => {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-24 md:py-36 bg-[#050505] relative overflow-hidden border-t border-white/10"
    >
      {/* Subtle Background Radial Glow */}
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.035),transparent_70%)] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container mx-auto px-6 max-w-6xl text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          {/* Eyebrow */}
          <span className="eyebrow block mb-7 border border-white/15 px-4 py-1.5 rounded-full bg-white/[0.03]">
            Initiate Collaboration
          </span>

          {/* Heading */}
          <h2
            id="contact-heading"
            className="text-3xl sm:text-5xl md:text-6xl font-bold uppercase tracking-tight font-display text-white mb-5 max-w-3xl"
          >
            Have something worth building?
          </h2>

          <p className="text-white/70 text-base sm:text-lg max-w-xl mx-auto font-light leading-relaxed mb-10">
            Tell us about your project, vision, or timeline. We will review your requirements and
            return with actionable feedback and a direct proposal.
          </p>

          {/* Giant Interactive Email (Solid crisp on mobile, signature outline on desktop) */}
          <div className="my-4">
            <a
              href="mailto:contact@valanthir.com"
              className="inline-flex items-center min-h-[48px] py-2 px-2 text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-tighter font-display text-white md:text-outline md:hover:text-white transition-all duration-400 focus-ring rounded-lg"
            >
              contact@valanthir.com
            </a>
          </div>

          {/* Direct CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 mt-7 mb-14">
            <a
              href="mailto:contact@valanthir.com"
              className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-8 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest font-semibold hover:bg-neutral-200 hover:-translate-y-0.5 transition-all duration-200 focus-ring"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Send an email</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
            </a>

            <a
              href="https://wa.me/9779845081875?text=Hi%20Valanthir%2C%20I%20want%20to%20talk%20about%20a%20project."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-full border border-white/25 text-white/90 text-xs font-mono uppercase tracking-widest hover:border-white hover:text-white transition-all duration-200 bg-white/[0.04] focus-ring"
            >
              <span>Chat on WhatsApp</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {/* Trust Guarantees */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-mono text-white/70 border-t border-white/10 pt-8">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Response within 24 hours</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>NDA on request</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" aria-hidden="true" />
              <span>Discovery is always free</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default CtaSection
