import { motion } from 'framer-motion'
import { Code2, Smartphone, Sparkles, GitMerge, Cloud, Headphones } from 'lucide-react'

const FeaturesSection = () => {
  const capabilities = [
    { icon: Code2, title: 'Custom Software Development', desc: 'High-performance web applications, enterprise portals, and the robust APIs that power them.' },
    { icon: Sparkles, title: 'Product & UI/UX Design', desc: 'Intuitive interfaces built for conversion—from seamless onboarding flows to comprehensive design systems.' },
    { icon: GitMerge, title: 'Dedicated Project Management', desc: 'Clear milestones, transparent weekly updates, and a single point of contact driving your success.' },
    { icon: Headphones, title: 'Ongoing Care & Support', desc: "We don't just launch and leave. We provide continuous monitoring, reliable backups, and iterative improvements." }
  ]

  return (
    <section id="features" className="py-24 bg-[#050505] relative overflow-hidden">
      <div className="container-custom relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16 lg:mb-24"
        >
          <span className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">The Valanthir standard</span>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white max-w-3xl mx-auto leading-tight">
            Four ways we accelerate your growth.
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {capabilities.map((cap, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="bg-[#121214] p-8 rounded-3xl border border-white/5 shadow-glass hover:bg-[#18181b] hover:border-white/10 transition-all duration-300 group"
            >
              <div className="w-14 h-14 bg-white/5 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/5 group-hover:bg-white/10 transition-colors mb-6">
                <cap.icon className="w-6 h-6 text-white/70 group-hover:text-white transition-colors duration-500 group-hover:scale-110" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{cap.title}</h3>
              <p className="text-text-secondary leading-relaxed font-light">{cap.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
export default FeaturesSection
