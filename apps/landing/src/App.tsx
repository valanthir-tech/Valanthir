import { Routes, Route } from 'react-router-dom'

// Pages will be imported from copied landing pages
const Home = () => <div>Home Page - Coming Soon</div>
const Contact = () => <div>Contact Page - Coming Soon</div>

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<Contact />} />
    </Routes>
  )
}

export default App
