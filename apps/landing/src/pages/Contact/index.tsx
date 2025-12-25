import Navbar from '../../components/shared/Navbar';
import Footer from '../../components/shared/Footer';
import ContactSection from '../../components/ContactSection';

export default function Contact() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-20">
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
