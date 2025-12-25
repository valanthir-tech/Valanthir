import Navbar from '../components/shared/Navbar'
import HeroSection from '../components/HeroSection'
import ProductsSection from '../components/ProductsSection'
import FeaturesSection from '../components/FeaturesSection'
import Footer from '../components/shared/Footer'

const Home = () => {
  return (
    <div className="min-h-screen relative bg-black">
      {/* Navbar */}
      <Navbar />
      
      {/* Hero Section */}
      <HeroSection />
      
      {/* Content Sections */}
      <div className="relative z-10">
        <ProductsSection />
        <FeaturesSection />
        <Footer />
      </div>
    </div>
  )
}

export default Home
