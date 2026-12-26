import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import BlackHoleBackground from './black-hole'

const wordReveal = {
  hidden: { opacity: 0, y: '105%' },
  visible: (i: number) => ({
    opacity: 1,
    y: '0%',
    transition: {
      duration: 0.75,
      delay: 0.12 + i * 0.1,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

const HeroSection = () => {
  const heroWrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const handleScroll = () => {
      if (!heroWrapperRef.current) return
      const scrolled = window.scrollY
      if (scrolled < 900) {
        heroWrapperRef.current.style.transform = `translate3d(0, ${scrolled * 0.2}px, 0)`
        heroWrapperRef.current.style.opacity = `${Math.max(0, 1 - scrolled / 650)}`
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#050505] pt-24 pb-10 md:pt-28 md:pb-12">
      {/* WebGPU Black Hole Atmosphere */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none" aria-hidden="true">
        <BlackHoleBackground />
        {/* Vignette + bottom scrim for crisp typography and smooth section blend */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,5,5,0.12)_0%,rgba(5,5,5,0.6)_70%,#050505_100%)] z-10" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent z-10" />
      </div>

      {/* Hero Content */}
      <div
        ref={heroWrapperRef}
        className="relative z-20 container mx-auto px-6 max-w-7xl flex flex-col justify-center"
      >
        <div className="max-w-6xl">
          {/* Eyebrow Studio Tag */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.05}
            className="flex flex-wrap items-center gap-3 mb-5 md:mb-6"
          >
            <span className="eyebrow border border-white/20 px-3.5 py-1.5 rounded-full bg-[#050505]/70 backdrop-blur-md text-white/80">
              Software Studio · Kathmandu
            </span>
            <span className="text-white/40 text-xs font-mono hidden sm:inline" aria-hidden="true">/</span>
            <span className="text-xs font-mono text-white/65 tracking-wider hidden sm:inline">
              Est. 2024
            </span>
          </motion.div>

          {/* Kinetic Display Headline */}
          <h1 className="mb-6 md:mb-8 select-none drop-shadow-[0_2px_16px_rgba(5,5,5,0.85)]">
            <span className="block overflow-hidden">
              <motion.span
                className="block text-6xl sm:text-7xl md:text-[7.25rem] lg:text-[8.25rem] xl:text-[9.25rem] font-bold uppercase tracking-tighter leading-[0.86] font-display text-outline hover:text-white transition-all duration-500 cursor-default"
                variants={wordReveal}
                initial="hidden"
                animate="visible"
                custom={0}
              >
                DESIGN,
              </motion.span>
            </span>

            <span className="block overflow-hidden">
              <motion.span
                className="block text-6xl sm:text-7xl md:text-[7.25rem] lg:text-[8.25rem] xl:text-[9.25rem] font-bold uppercase tracking-tighter leading-[0.86] font-display text-white"
                variants={wordReveal}
                initial="hidden"
                animate="visible"
                custom={1}
              >
                BUILD
              </motion.span>
            </span>

            <span className="block overflow-hidden">
              <motion.span
                className="block text-6xl sm:text-7xl md:text-[7.25rem] lg:text-[8.25rem] xl:text-[9.25rem] font-bold uppercase tracking-tighter leading-[0.86] font-display text-white"
                variants={wordReveal}
                initial="hidden"
                animate="visible"
                custom={2}
              >
                &amp; SCALE
              </motion.span>
            </span>
          </h1>

          {/* Studio Manifesto & CTAs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-end pt-5 border-t border-white/15">
            <motion.p
              className="md:col-span-7 text-base sm:text-lg md:text-xl text-white/75 font-light leading-relaxed"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.55}
            >
              We build <strong className="text-white font-medium">digital products</strong> where
              design meets engineering, helping ambitious founders and companies turn complex ideas
              into <strong className="text-white font-medium">software that runs</strong>.
            </motion.p>

            <motion.div
              className="md:col-span-5 flex flex-wrap items-center gap-3.5 md:justify-end"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.7}
            >
              <a
                href="#contact"
                className="group inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest font-semibold hover:bg-neutral-200 hover:-translate-y-0.5 transition-all duration-200 focus-ring"
              >
                <span>Start a project</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
              </a>

              <a
                href="#works"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full border border-white/30 bg-[#050505]/70 backdrop-blur-md text-white/90 text-xs font-mono uppercase tracking-widest hover:border-white hover:text-white transition-all duration-200 focus-ring"
              >
                <span>See work</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
