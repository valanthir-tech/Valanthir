import Navbar from '../components/shared/Navbar'
import HeroSection from '../components/HeroSection'
import FeaturesSection from '../components/FeaturesSection'
import HowWeWorkSection from '../components/HowWeWorkSection'
import ProofOfWorkSection from '../components/ProofOfWorkSection'
import CtaSection from '../components/CtaSection'
import Footer from '../components/shared/Footer'

const Home = () => {
  return (
    <div className="min-h-screen relative font-sans text-white bg-[#050505] selection:bg-white/20 selection:text-white">
      {/* Global Noise Overlay */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.05] mix-blend-overlay"
        style={{ backgroundImage: 'url("https://grainy-gradients.vercel.app/noise.svg")' }}
      />

      <Navbar />
      <HeroSection />
      <div className="relative z-10 flex flex-col">
        <FeaturesSection />
        <HowWeWorkSection />
        <ProofOfWorkSection />
        <CtaSection />
        <Footer />
      </div>
    </div>
  )
}

export default Home
