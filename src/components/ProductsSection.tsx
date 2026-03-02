import { motion } from 'framer-motion'
import { Globe, LayoutDashboard, Database, Network, Mic, BrainCircuit } from 'lucide-react'

const ProductsSection = () => {
  const services = [
    {
      id: 'web',
      icon: Globe,
      subIcon: LayoutDashboard,
      title: 'Static & Admin Websites',
      description: 'Lightning-fast, highly aesthetic static sites paired with powerful, easy-to-use custom admin panels to manage your content effortlessly.',
      color: 'from-zinc-500 to-zinc-800',
      accent: 'text-zinc-300',
      glow: 'bg-zinc-500/20'
    },
    {
      id: 'erp',
      icon: Database,
      subIcon: Network,
      title: 'Custom ERP Software',
      description: 'Bespoke Enterprise Resource Planning infrastructure tailored specifically to your business workflows. Scale without limits.',
      color: 'from-brand-cyan/80 to-blue-900',
      accent: 'text-brand-cyan',
      glow: 'bg-brand-cyan/20'
    },
    {
      id: 'ai',
      icon: BrainCircuit,
      subIcon: Mic,
      title: 'VanniAI Calling Agent',
      description: 'Deploy conversational AI agents that handle bookings, customer support, and sales calls 24/7 with human-like latency.',
      color: 'from-brand-purple/80 to-pink-900',
      accent: 'text-brand-purple',
      glow: 'bg-brand-purple/20'
    }
  ]

  return (
    <section id="services" className="relative py-24 bg-black overflow-hidden border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg h-[600px] bg-white/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="container-custom relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 lg:mb-24"
        >
          <span className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">What We Deliver</span>
          <h2 className="text-4xl md:text-5xl lg:text-[56px] font-bold tracking-tighter text-white max-w-3xl mx-auto leading-tight">
            Elite Engineering <br className="hidden sm:block" /> for ambitious companies
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {services.map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              whileHover={{ y: -5 }}
              className="group relative flex flex-col p-8 sm:p-10 bg-card rounded-[2rem] border border-white/10 hover:border-white/20 transition-all duration-500 overflow-hidden cursor-pointer"
            >
              {/* Card Glow */}
              <div className={`absolute -top-32 -right-32 w-64 h-64 ${service.glow} blur-[80px] rounded-full transition-transform duration-700 group-hover:scale-150 group-hover:opacity-70 opacity-30`} />

              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center justify-between mb-8">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${service.color} border border-white/10 shadow-glass`}>
                    <service.icon className="w-8 h-8 text-white" />
                  </div>
                  <service.subIcon className={`w-6 h-6 ${service.accent} opacity-50 block`} />
                </div>

                <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">{service.title}</h3>
                <p className="text-text-secondary leading-relaxed font-light mb-8 flex-grow">
                  {service.description}
                </p>

                <div className="flex items-center text-sm font-semibold tracking-wide text-white uppercase group-hover:pl-2 transition-all duration-300">
                  <span className={`${service.accent}`}>Learn More</span>
                  <svg className={`w-4 h-4 ml-2 transition-transform duration-300 -translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 ${service.accent}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProductsSection
