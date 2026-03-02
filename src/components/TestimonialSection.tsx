import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'

const TestimonialSection = () => {
    return (
        <section className="section bg-black border-y border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-transparent pointer-events-none" />
            <div className="container-custom relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="max-w-4xl mx-auto bg-card border border-white/10 rounded-[24px] p-10 sm:p-16 shadow-glass text-center relative hover:border-white/20 transition-colors duration-300 group cursor-pointer"
                >
                    {/* Quote Icon */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-accent text-white w-14 h-14 rounded-full flex items-center justify-center shadow-glass group-hover:scale-110 group-hover:bg-brand-cyan transition-all duration-500">
                        <Quote className="w-6 h-6 fill-current" />
                    </div>

                    <p className="text-2xl sm:text-3xl md:text-3xl font-medium text-white leading-tight mb-10 tracking-tight">
                        "Valanthir's platform didn't just meet our scale—it completely redefined our operational velocity. An absolute masterclass in AI infrastructure."
                    </p>

                    <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-[#27272A] mb-4 overflow-hidden border-2 border-white/10 shadow-glass group-hover:border-white/30 transition-colors duration-500">
                            {/* Grayscale avatar placeholder */}
                            <img src="https://ui-avatars.com/api/?name=Sarah+Chen&background=random&color=fff&size=150" alt="Sarah Chen" className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500" />
                        </div>
                        <h4 className="text-lg font-bold text-white group-hover:text-brand-accent transition-colors">Sarah Chen</h4>
                        <p className="text-sm text-text-secondary font-medium uppercase tracking-wider mt-1">CTO, GlobalTech Enterprises</p>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}

export default TestimonialSection
