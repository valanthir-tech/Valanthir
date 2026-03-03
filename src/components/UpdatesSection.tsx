import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Newspaper, Lightbulb } from 'lucide-react'

const UpdatesSection = () => {
    const updates = [
        {
            icon: Lightbulb,
            category: 'Coming Soon',
            title: 'Vanni AI — Your 24/7 Calling Agent',
            desc: 'Vanni AI is our AI-powered inbound & outbound calling agent. Handle bookings, support, and sales calls around the clock with human-like conversation — no staff required.',
            image: 'bg-[#18181B] border border-white/5'
        },
        {
            icon: Newspaper,
            category: 'Coming Soon',
            title: 'Inventory POS — Offline-First for Nepal',
            desc: 'A modern Stock & Inventory Management POS built for Nepal\'s retail market. Works offline, syncs in real-time, and supports IRD compliance, BS dates, and Nepali localization.',
            image: 'bg-[#18181B] border border-white/5'
        },
        {
            icon: BookOpen,
            category: 'Coming Soon',
            title: 'DineDex — Restaurant Management Reimagined',
            desc: 'Full-featured restaurant management with QR code ordering, live inventory, order tracking, kitchen display, and an analytics dashboard — all from one clean interface.',
            image: 'bg-[#18181B] border border-white/5'
        }
    ]

    return (
        <section id="research" className="section container-custom overflow-hidden">
            <div className="flex flex-col sm:flex-row justify-between items-end mb-12 sm:mb-16 gap-6">
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <span className="text-brand-cyan font-bold uppercase tracking-widest text-sm mb-4 block">What's Next</span>
                    <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
                        Products in the Pipeline
                    </h2>
                </motion.div>
                <motion.button
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="group text-white font-semibold hover:text-brand-cyan transition-colors flex items-center gap-2 cursor-pointer"
                >
                    See Roadmap
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {updates.map((update, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: i * 0.15 }}
                        className="group flex flex-col cursor-pointer"
                    >
                        <div className={`w-full aspect-[4/3] rounded-[20px] mb-6 overflow-hidden ${update.image} shadow-glass border border-white/10 transition-transform duration-500 group-hover:-translate-y-2 relative flex items-center justify-center`}>
                            {/* Visual concept */}
                            <update.icon className="w-24 h-24 text-white/30 group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm mix-blend-overlay transition-opacity duration-300 group-hover:opacity-0" />
                        </div>
                        <span className="text-sm font-bold text-brand-accent uppercase tracking-widest mb-3 block">{update.category}</span>
                        <h3 className="text-2xl font-bold text-white mb-3 leading-snug group-hover:text-brand-cyan transition-colors">{update.title}</h3>
                        <p className="text-text-secondary leading-relaxed line-clamp-3">
                            {update.desc}
                        </p>
                    </motion.div>
                ))}
            </div>
        </section>
    )
}

export default UpdatesSection
