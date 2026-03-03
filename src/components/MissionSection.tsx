import { motion } from 'framer-motion'

const MissionSection = () => {
    const logos = ['WEBSITE', 'VANNI AI', 'INVENTORY', 'DINEDEX']

    return (
        <section id="features" className="py-32 relative bg-[#050505]">
            <div className="container mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-4xl mx-auto text-center"
                >
                    <h2 className="text-3xl md:text-5xl lg:text-6xl leading-tight text-white/90 mb-12 font-serif">
                        Four products. One ecosystem. Entirely built for Nepal.
                    </h2>
                    <p className="text-xl md:text-2xl text-gray-500 leading-relaxed font-light">
                        From pixel-perfect websites and AI-powered calling agents to offline-ready POS systems and full restaurant management — Valanthir is building the digital backbone of Nepal's next business generation.
                    </p>
                </motion.div>

                {/* Logo Grid */}
                <div className="mt-32 max-w-4xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center opacity-40 grayscale hover:grayscale-0 hover:opacity-60 transition-all duration-500">
                        {logos.map((logo, i) => (
                            <motion.div
                                key={logo}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                                className="font-bold text-xl tracking-widest select-none text-white"
                            >
                                {logo}
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}

export default MissionSection
