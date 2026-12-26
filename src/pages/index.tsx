import Navbar from '../components/shared/Navbar'
import HeroSection from '../components/HeroSection'
import FeaturesSection from '../components/FeaturesSection'
import HowWeWorkSection from '../components/HowWeWorkSection'
import ProofOfWorkSection from '../components/ProofOfWorkSection'
import CtaSection from '../components/CtaSection'
import Footer from '../components/shared/Footer'

const Home = () => {
  return (
    <div className="min-h-screen relative text-white bg-[#050505] selection:bg-white selection:text-black">
      {/* Skip to main content for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-white focus:text-black focus:text-xs focus:font-mono focus:uppercase focus:tracking-widest focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Global Grain Film Noise Overlay */}
      <div className="noise-overlay" aria-hidden="true" />

      {/* Header Navigation */}
      <Navbar />

      {/* Main Experience */}
      <main id="main-content" className="relative z-10 flex flex-col">
        <HeroSection />
        <FeaturesSection />
        <HowWeWorkSection />
        <ProofOfWorkSection />
        <CtaSection />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}

export default Home
