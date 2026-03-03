import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const CtaSection = () => {
    return (
        <section className="section container-custom pb-32">
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="bg-[#09090b] rounded-[32px] p-12 sm:p-20 text-center relative overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(255,255,255,0.05)]"
            >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 0.3 }}
                    transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-brand-cyan/10 blur-[120px] rounded-full"
                />

                <div className="relative z-10 flex flex-col items-center max-w-3xl mx-auto">
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tighter mb-6">
                        Let's build your next <br className="hidden sm:block" /> digital product.
                    </h2>
                    <p className="text-xl text-text-secondary mb-10 font-light">
                        Need a stunning website, a custom admin panel, or want early access to Vanni AI, Inventory POS, or DineDex? Let's talk.
                    </p>
                    <button className="group bg-white text-black px-10 py-4 flex items-center justify-center gap-3 rounded-xl font-bold text-lg hover:bg-gray-200 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-95 cursor-pointer w-full sm:w-auto">
                        Get in Touch
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </motion.div>
        </section>
    )
}

export default CtaSection
