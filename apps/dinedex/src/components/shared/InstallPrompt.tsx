import { useLocation } from 'react-router-dom'
import usePWA from '../../hooks/usePWA'

// SVG Icons for each product
const RestaurantIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)

const PhoneIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const InventoryIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
)

const AdminIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

const DefaultIcon = () => (
  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)

// Product configurations for PWA install prompts
const productConfig = {
  'manage-restro': {
    name: 'DineDex',
    icon: RestaurantIcon,
    gradient: 'bg-gradient-to-br from-orange-500 to-red-500',
    buttonClass: 'bg-orange-500 hover:bg-orange-600 text-white',
    description: 'Manage your restaurant with ease, even offline!'
  },
  'ai-calling-agent': {
    name: 'AI Calling Agent',
    icon: PhoneIcon,
    gradient: 'bg-gradient-to-br from-purple-500 to-indigo-600',
    buttonClass: 'bg-purple-500 hover:bg-purple-600 text-white',
    description: 'Your AI-powered calling assistant'
  },
  'inventory-system': {
    name: 'InventoriQ',
    icon: InventoryIcon,
    gradient: 'bg-gradient-to-br from-blue-500 to-cyan-600',
    buttonClass: 'bg-blue-500 hover:bg-blue-600 text-white',
    description: 'Smart inventory management on the go'
  },
  'admin': {
    name: 'Valanthir Admin',
    icon: AdminIcon,
    gradient: 'bg-gradient-to-br from-gray-700 to-gray-900',
    buttonClass: 'bg-gray-700 hover:bg-gray-800 text-white',
    description: 'Admin dashboard at your fingertips'
  },
  'default': {
    name: 'Valanthir',
    icon: DefaultIcon,
    gradient: 'bg-gradient-to-br from-orange-500 to-red-500',
    buttonClass: 'bg-orange-500 hover:bg-orange-600 text-white',
    description: 'Install for quick access and offline functionality'
  }
}

function getProductFromPath(pathname: string) {
  if (pathname.startsWith('/dinedex')) return productConfig['manage-restro']
  if (pathname.startsWith('/ai-calling-agent')) return productConfig['ai-calling-agent']
  if (pathname.startsWith('/inventory-system')) return productConfig['inventory-system']
  if (pathname.startsWith('/admin')) return productConfig['admin']
  return productConfig['default']
}

function InstallPrompt() {
  const { isInstallable, installApp, dismissPrompt } = usePWA()
  const location = useLocation()
  
  const product = getProductFromPath(location.pathname)
  const IconComponent = product.icon

  if (!isInstallable) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slide-up">
      <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-large border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={`w-12 h-12 ${product.gradient} rounded-xl flex items-center justify-center flex-shrink-0`}>
            <IconComponent />
          </div>

          {/* Content */}
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 mb-1">Install {product.name}</h3>
            <p className="text-sm text-gray-600 mb-4">
              {product.description}
            </p>
            <div className="flex gap-2">
              <button 
                onClick={installApp}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${product.buttonClass}`}
              >
                Install
              </button>
              <button 
                onClick={dismissPrompt}
                className="px-4 py-2 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition-all"
              >
                Not Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InstallPrompt
