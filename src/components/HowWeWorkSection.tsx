import { motion } from 'framer-motion'

const HowWeWorkSection = () => {
    const steps = [
        { num: '01', title: 'Discovery', desc: 'We analyze your needs and provide a clear, fixed-scope proposal.' },
        { num: '02', title: 'Design', desc: 'Interactive prototypes delivered before we write a single line of code.' },
        { num: '03', title: 'Engineering', desc: 'Weekly demonstrations of live, working software.' },
        { num: '04', title: 'Launch & Support', desc: 'Seamless deployment followed by dedicated, ongoing care.' },
    ]

    return (
        <section id="process" className="py-32 relative bg-[#050505]">
            <div className="container mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-4xl mx-auto mb-20"
                >
                    <span className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs mb-4 block">How we work</span>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl leading-tight text-white/90 font-serif">
                        A transparent path <br className="hidden md:block" /> from concept to launch.
                    </h2>
                </motion.div>

                {/* Steps List */}
                <div className="max-w-4xl mx-auto space-y-12">
                    {steps.map((step, i) => (
                        <motion.div
                            key={step.num}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                            className="flex flex-col md:flex-row md:items-baseline gap-4 md:gap-12 pb-12 border-b border-white/10 last:border-0"
                        >
                            <span className="font-serif text-3xl md:text-5xl text-white/20 font-bold">
                                {step.num}
                            </span>
                            <div>
                                <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 font-serif">
                                    {step.title}
                                </h3>
                                <p className="text-gray-400 text-lg md:text-xl font-light">
                                    {step.desc}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default HowWeWorkSection
