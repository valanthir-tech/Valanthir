import { motion } from 'framer-motion'
import { Rocket, ShieldCheck, Zap, Code2, Headphones, Sparkles } from 'lucide-react'

const FeaturesSection = () => {
  const capabilities = [
    { icon: Zap, title: 'Lightning Fast', desc: 'Optimized performance hitting perfect Lighthouse scores.' },
    { icon: ShieldCheck, title: 'Secure & Reliable', desc: 'Enterprise-grade security embedded throughout your custom ERP and admin panels.' },
    { icon: Code2, title: 'Clean Architecture', desc: 'Maintainable, scalable, and beautifully structured code.' },
    { icon: Sparkles, title: 'Aesthetic Focus', desc: 'Sleek dark mode, fluid micro-interactions, and jaw-dropping visuals.' },
    { icon: Headphones, title: '24/7 AI Reception', desc: 'VanniAI ensures you never miss a client call again, automating your entire outreach.' },
    { icon: Rocket, title: 'Rapid Deployment', desc: 'From static sites to complex web apps, deployed seamlessly.' }
  ]

  return (
    <section id="features" className="py-24 bg-[#09090b] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-cyan/5 to-transparent pointer-events-none" />

      <div className="container-custom relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16 lg:mb-24"
        >
          <span className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">The Valanthir standard</span>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white max-w-3xl mx-auto leading-tight">
            Built for Elite Performance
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
