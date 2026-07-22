import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const CtaSection = () => {
    return (
        <section id="contact" className="section container-custom py-32 bg-[#050505]">
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="max-w-4xl mx-auto text-center relative z-10"
            >
                <div className="flex flex-col items-center">
                    <span className="text-white/50 font-bold uppercase tracking-[0.2em] text-xs mb-4 block text-center">Initiate a project</span>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-white mb-6">
                        Got an idea? Let's <br className="hidden sm:block" /> build it together.
                    </h2>
                    <p className="text-lg md:text-xl text-gray-400 mb-12 font-light max-w-2xl leading-relaxed">
                        You don't need a perfect brief—just share your vision. We'll review it and get back to you within 24 hours with strategic insights, an action plan, and a clear estimate. The discovery phase is completely free with zero commitments.
                    </p>

                    <a 
                        href="mailto:contact@valanthir.com" 
                        className="group bg-white text-black px-10 py-4 flex items-center justify-center gap-3 rounded-xl font-bold text-lg hover:bg-gray-200 transition-colors cursor-pointer"
                    >
                        Send inquiry
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </a>
                </div>
            </motion.div>
        </section>
    )
}

export default CtaSection
