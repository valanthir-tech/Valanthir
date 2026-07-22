import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Globe } from 'lucide-react'

const ProofOfWorkSection = () => {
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
                    className="mb-32 max-w-4xl mx-auto"
                >
                    <span className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs mb-4 block text-center">Proof of work</span>
                    <h2 className="text-4xl md:text-6xl text-center font-serif text-white">
                        Platforms driving <br />
                        <span className="italic">real businesses.</span>
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Card 1 — Loyino (White Theme) */}
                    <motion.div style={{ y: cardDownY }}>
                        <motion.a
                            href="https://loyino.valanthir.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-white rounded-3xl p-8 md:p-12 flex flex-col justify-between shadow-2xl group cursor-pointer hover:shadow-[0_20px_50px_rgba(255,255,255,0.15)] transition-all duration-500 block"
                            style={{ aspectRatio: '4 / 5' }}
                        >
                            <div className="flex justify-between items-start mb-8">
                                <span className="text-black font-medium text-xs border border-black/20 px-3 py-1 rounded-full bg-black/5 whitespace-nowrap">New Product</span>
                                <span className="text-black/50 font-medium text-sm border border-black/10 px-3 py-1 rounded-full">01</span>
                            </div>

                            <div>
                                <img src="/loyino.png" alt="Loyino Logo" className="h-10 sm:h-12 object-contain drop-shadow-md mb-6" />
                                <p className="text-black/60 text-lg leading-snug">
                                    Digital loyalty card and stamp card platform for small businesses in Nepal. Reward repeat customers, track visits, and grow without paper cards or app installs.
                                </p>
                            </div>

                            <div className="w-full h-px bg-black/10 mt-8" />
                        </motion.a>
                    </motion.div>

                    {/* Card 2 — Website Building (Dark Theme) */}
                    <motion.div style={{ y: cardUpY }} className="md:mt-24">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-[#111] border border-white/10 rounded-3xl p-8 md:p-12 flex flex-col justify-between shadow-2xl hover:border-white/30 hover:shadow-[0_20px_50px_rgba(255,255,255,0.05)] transition-all duration-500 group cursor-pointer"
                            style={{ aspectRatio: '4 / 5' }}
                        >
                            <div className="flex justify-between items-start">
                                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                                    <Globe className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-white/50 font-medium text-sm border border-white/10 px-3 py-1 rounded-full">02</span>
                            </div>

                            <div>
                                <h3 className="text-4xl md:text-5xl text-white mb-4 leading-none tracking-tight font-serif">
                                    Custom <br />Platforms
                                </h3>
                                <p className="text-gray-400 text-lg leading-snug">
                                    Pixel-perfect landing pages, marketing sites, and full-featured admin dashboards with CRUD — built to load instantly, look stunning on every device.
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

export default ProofOfWorkSection
