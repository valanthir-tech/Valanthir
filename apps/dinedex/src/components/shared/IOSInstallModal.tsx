import React from 'react'

interface IOSInstallModalProps {
    productName?: string
    productIcon?: React.ReactNode
    themeColor?: string
    onClose: () => void
}

const IOSInstallModal = ({
    productName = 'DineDex',
    productIcon = <img src="/icons/favicon.svg" alt="DineDex" className="w-10 h-10 object-contain" />,
    themeColor = 'from-emerald-500 to-emerald-600',
    onClose
}: IOSInstallModalProps) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-slide-up p-6">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mb-4">
                        {productIcon}
                    </div>
                    <h3 className="font-bold text-xl text-gray-900">Install {productName}</h3>
                    <p className="text-gray-500 text-sm mt-1">Add to your Home Screen</p>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="flex items-start gap-4">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-gray-600">
                            1
                        </div>
                        <div className="text-left">
                            <p className="font-medium text-gray-900 text-sm">Tap the Share button</p>
                            <p className="text-gray-500 text-xs mt-0.5">
                                Look for <span className="inline-flex items-center align-middle mx-1"><svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg></span> in your browser
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-gray-600">
                            2
                        </div>
                        <div className="text-left">
                            <p className="font-medium text-gray-900 text-sm">Tap "Add to Home Screen"</p>
                            <p className="text-gray-500 text-xs mt-0.5">
                                Scroll down to find <span className="inline-flex items-center align-middle mx-1 bg-gray-100 p-0.5 rounded"><svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg></span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-gray-600">
                            3
                        </div>
                        <div className="text-left">
                            <p className="font-medium text-gray-900 text-sm">Tap "Add" to confirm</p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={onClose}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-orange-500/20"
                >
                    Got it!
                </button>            </div>
        </div>
    )
}

export default IOSInstallModal
