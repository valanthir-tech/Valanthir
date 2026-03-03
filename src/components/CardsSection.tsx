import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Globe, Mic, ShoppingCart, UtensilsCrossed } from 'lucide-react'

const CardsSection = () => {
    const sectionRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start end', 'end start'],
    })

    const cardUpY = useTransform(scrollYProgress, [0, 1], [60, -60])
    const cardDownY = useTransform(scrollYProgress, [0, 1], [-40, 40])

    return (
        <section id="works" ref={sectionRef} className="py-40 relative overflow-hidden bg-[#050505]">
            <div className="container mx-auto px-6 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-32"
                >
                    <h2 className="text-5xl md:text-7xl text-center font-serif text-white">
                        What we <br />
                        <span className="italic">build for you</span>
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {/* Card 1 — Website Building */}
                    <motion.div style={{ y: cardDownY }}>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-white rounded-3xl p-8 md:p-12 flex flex-col justify-between shadow-2xl hover:shadow-[0_20px_50px_rgba(255,255,255,0.15)] transition-all duration-500 group cursor-pointer"
                            style={{ aspectRatio: '4 / 5' }}
                        >
                            <div className="flex justify-between items-start">
                                <div className="w-12 h-12 rounded-full bg-black/10 flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                                    <Globe className="w-6 h-6 text-black" />
                                </div>
                                <span className="text-black font-medium text-sm border border-black/20 px-3 py-1 rounded-full">01</span>
                            </div>

                            <div>
                                <h3 className="text-4xl md:text-5xl text-black mb-4 leading-none tracking-tight font-serif">
                                    Website <br />Building
                                </h3>
                                <p className="text-black/60 text-lg leading-snug">
                                    Pixel-perfect landing pages, marketing sites, and full-featured admin dashboards with CRUD — built to load instantly, look stunning on every device, and give you total control of your content.
                                </p>
                            </div>

                            <div className="w-full h-px bg-black/10 mt-8" />
                        </motion.div>
                    </motion.div>

                    {/* Card 2 — Vanni AI */}
                    <motion.div style={{ y: cardUpY }} className="md:mt-24">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-[#111] border border-white/10 rounded-3xl p-8 md:p-12 flex flex-col justify-between shadow-2xl group cursor-pointer hover:border-white/30 transition-all duration-500"
                            style={{ aspectRatio: '4 / 5' }}
                        >
                            <div className="flex justify-between items-start">
                                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                    <Mic className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-white/50 font-medium text-xs border border-white/10 px-3 py-1 rounded-full">Coming Soon</span>
                                    <span className="text-white/50 font-medium text-sm border border-white/10 px-3 py-1 rounded-full">02</span>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-4xl md:text-5xl text-white mb-4 leading-none tracking-tight font-serif">
                                    Vanni <br />AI
                                </h3>
                                <p className="text-gray-400 text-lg leading-snug">
                                    Conversational AI calling agent that handles bookings, customer support, and sales calls 24/7 — with human-like natural language and near-zero latency.
                                </p>
                            </div>

                            <div className="w-full h-px bg-white/10 mt-8" />
                        </motion.div>
                    </motion.div>

                    {/* Card 3 — Inventory POS */}
                    <motion.div style={{ y: cardDownY }}>
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-white rounded-3xl p-8 md:p-12 flex flex-col justify-between shadow-2xl hover:shadow-[0_20px_50px_rgba(255,255,255,0.15)] transition-all duration-500 group cursor-pointer"
                            style={{ aspectRatio: '4 / 5' }}
                        >
                            <div className="flex justify-between items-start">
                                <div className="w-12 h-12 rounded-full bg-black/10 flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                                    <ShoppingCart className="w-6 h-6 text-black" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-black/40 font-medium text-xs border border-black/20 px-3 py-1 rounded-full">Coming Soon</span>
                                    <span className="text-black font-medium text-sm border border-black/20 px-3 py-1 rounded-full">03</span>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-4xl md:text-5xl text-black mb-4 leading-none tracking-tight font-serif">
                                    Inventory <br />POS
                                </h3>
                                <p className="text-black/60 text-lg leading-snug">
                                    Offline-first Stock & Inventory Management with a full Point of Sale system. Real-time sync, built for Nepal's retail and SME market.
                                </p>
                            </div>

                            <div className="w-full h-px bg-black/10 mt-8" />
                        </motion.div>
                    </motion.div>

                    {/* Card 4 — DineDex */}
                    <motion.div style={{ y: cardUpY }} className="md:mt-24">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-[#111] border border-white/10 rounded-3xl p-8 md:p-12 flex flex-col justify-between shadow-2xl group cursor-pointer hover:border-white/30 transition-all duration-500"
                            style={{ aspectRatio: '4 / 5' }}
                        >
                            <div className="flex justify-between items-start">
                                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                    <UtensilsCrossed className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-white/50 font-medium text-xs border border-white/10 px-3 py-1 rounded-full">Coming Soon</span>
                                    <span className="text-white/50 font-medium text-sm border border-white/10 px-3 py-1 rounded-full">04</span>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-4xl md:text-5xl text-white mb-4 leading-none tracking-tight font-serif">
                                    Dine <br />Dex
                                </h3>
                                <p className="text-gray-400 text-lg leading-snug">
                                    Modern restaurant management system with order management, QR code ordering, live inventory tracking, and an analytics dashboard — all in one place.
                                </p>
                            </div>

                            <div className="w-full h-px bg-white/10 mt-8" />
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            {/* Background Dot Pattern */}
            <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] opacity-10 pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                }}
            />
        </section>
    )
}

export default CardsSection
