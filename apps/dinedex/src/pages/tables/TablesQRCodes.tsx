import { useState, useEffect, useMemo } from 'react'
import QRCode from 'qrcode'
import { PageHeader, StatsCard, ActionButton, EmptyState, Loader } from '@/components/ui'
import { useTables } from '@/hooks/api/useTables'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { Loader2, AlertCircle, RefreshCw, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { getAppBaseUrl } from '@/config/routes'

interface TableQR {
  id: string
  tableNo: string | number
  floor: string
  qrCode: string
  menuUrl: string
  lastGenerated: string
  scans: number
}

const TablesQRCodes = () => {
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''

  const { tables, spaces, isLoading, error, fetchTables, fetchSpaces, uploadQRCodeImage, deleteTable } = useTables({
    restaurantId,
    autoFetch: false
  })

  const [isGenerating, setIsGenerating] = useState<string | null>(null)
  const [isGeneratingAll, setIsGeneratingAll] = useState(false)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [tableToDelete, setTableToDelete] = useState<TableQR | null>(null)

  // Fetch data on mount
  useEffect(() => {
    if (restaurantId) {
      fetchTables()
      fetchSpaces()
    }
  }, [restaurantId])

  // Map tables to QR code format - uses qr_code_url from database
  const qrCodes = useMemo<TableQR[]>(() => {
    const baseUrl = getAppBaseUrl()
    return tables.map(table => {
      const space = spaces.find(s => s.id === table.space_id)
      return {
        id: table.id,
        tableNo: table.table_number || `T-${table.id.slice(0, 4)}`,
        floor: space?.name || 'Main Floor',
        qrCode: (table as any).qr_code_url || '', // Load from database
        menuUrl: `${baseUrl}/customer/entry?table=${table.id}&tableNo=${table.table_number}`,
        lastGenerated: (table as any).qr_code_generated_at?.split('T')[0] || '',
        scans: (table as any).qr_scan_count || 0
      }
    })
  }, [tables, spaces])

  const [selectedQR, setSelectedQR] = useState<TableQR | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const generateQRCode = async (tableQR: TableQR) => {
    setIsGenerating(tableQR.id)
    try {
      // Debug: Log the URL being encoded into the QR code
      console.log('[QR Generation] URL being encoded:', tableQR.menuUrl)
      console.log('[QR Generation] Base URL from getAppBaseUrl():', getAppBaseUrl())

      const tempCanvas = document.createElement('canvas')
      await QRCode.toCanvas(tempCanvas, tableQR.menuUrl, {
        width: 320,
        margin: 1,
        color: { dark: '#000000', light: '#FFFFFF' }
      })

      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Minimal layout: light background with a white card so edges are visible
      canvas.width = 480
      canvas.height = 540

      // Outer background
      ctx.fillStyle = '#F3F4F6'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Inner white card
      const cardX = 32
      const cardY = 24
      const cardWidth = canvas.width - cardX * 2
      const cardHeight = canvas.height - cardY * 2
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(cardX, cardY, cardWidth, cardHeight)

      const qrSize = 320
      const qrX = (canvas.width - qrSize) / 2
      const qrY = cardY + 40
      ctx.drawImage(tempCanvas, qrX, qrY, qrSize, qrSize)

      ctx.fillStyle = '#111827'
      ctx.font = 'bold 28px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`Table ${tableQR.tableNo}`, canvas.width / 2, qrY + qrSize + 40)

      const qrDataUrl = canvas.toDataURL('image/png')

      // Upload to Supabase storage and update database
      const publicUrl = await uploadQRCodeImage(tableQR.id, qrDataUrl)

      if (publicUrl) {
        // Refresh tables to get updated data
        await fetchTables()
        setSelectedQR({ ...tableQR, qrCode: publicUrl })
        setShowPreview(true)
        toast.success('QR code generated and saved!')
      } else {
        toast.error('Failed to save QR code')
      }
    } catch (error) {
      console.error('Error generating QR code:', error)
      toast.error('Failed to generate QR code')
    } finally {
      setIsGenerating(null)
    }
  }

  const generateAllQRCodes = async () => {
    const missing = qrCodes.filter(qr => !qr.qrCode)
    if (missing.length === 0) {
      toast.success('All QR codes are already generated!')
      return
    }

    setIsGeneratingAll(true)
    let successCount = 0
    let failCount = 0

    for (const qr of missing) {
      try {
        const tempCanvas = document.createElement('canvas')
        await QRCode.toCanvas(tempCanvas, qr.menuUrl, {
          width: 320,
          margin: 1,
          color: { dark: '#000000', light: '#FFFFFF' }
        })

        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) continue

        canvas.width = 480
        canvas.height = 540

        ctx.fillStyle = '#F3F4F6'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        const cardX = 32
        const cardY = 24
        const cardWidth = canvas.width - cardX * 2
        const cardHeight = canvas.height - cardY * 2
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(cardX, cardY, cardWidth, cardHeight)

        const qrSize = 320
        const qrX = (canvas.width - qrSize) / 2
        const qrY = cardY + 40
        ctx.drawImage(tempCanvas, qrX, qrY, qrSize, qrSize)

        ctx.fillStyle = '#111827'
        ctx.font = 'bold 28px Arial, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(`Table ${qr.tableNo}`, canvas.width / 2, qrY + qrSize + 40)

        const qrDataUrl = canvas.toDataURL('image/png')
        const publicUrl = await uploadQRCodeImage(qr.id, qrDataUrl)

        if (publicUrl) {
          successCount++
        } else {
          failCount++
        }
      } catch (error) {
        console.error(`Error generating QR code for table ${qr.tableNo}:`, error)
        failCount++
      }
    }

    // Refresh tables to get updated data
    await fetchTables()
    setIsGeneratingAll(false)

    if (failCount === 0) {
      toast.success(`Generated ${successCount} QR codes!`)
    } else {
      toast.error(`Generated ${successCount} QR codes, ${failCount} failed`)
    }
  }

  const regenerateQRCode = async (tableQR: TableQR) => {
    await generateQRCode(tableQR)
  }

  const downloadQRCode = async (tableQR: TableQR) => {
    if (!tableQR.qrCode) return

    try {
      const response = await fetch(tableQR.qrCode, {
        method: 'GET',
        mode: 'cors',
      })

      if (!response.ok) throw new Error('Network response was not ok')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `QR-Table-${tableQR.tableNo}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('QR code downloaded successfully')
    } catch (error) {
      console.error('Error downloading QR code:', error)
      toast.error('Failed to download QR code')
    }
  }

  const printQRCode = (tableQR: TableQR) => {
    if (!tableQR.qrCode) return
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`<html><head><title>QR Code - ${tableQR.tableNo}</title><style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;font-family:Arial,sans-serif;}.qr-container{text-align:center;padding:40px;border:2px solid #000;}h1{margin-bottom:20px;}img{margin:20px 0;}p{margin:10px 0;}</style></head><body><div class="qr-container"><h1>Table ${tableQR.tableNo}</h1><img src="${tableQR.qrCode}" alt="QR Code"/><p><strong>Scan to view menu</strong></p><p>${tableQR.floor}</p></div></body></html>`)
      printWindow.document.close()
      printWindow.print()
    }
  }

  // Delete table (moves to trash)
  const handleDeleteClick = (tableQR: TableQR) => {
    setTableToDelete(tableQR)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!tableToDelete) return

    setIsDeleting(tableToDelete.id)
    try {
      const success = await deleteTable(tableToDelete.id)
      if (success) {
        toast.success(`Table ${tableToDelete.tableNo} moved to trash`)
        setShowDeleteConfirm(false)
        setTableToDelete(null)
        // Refresh tables list
        await fetchTables()
      } else {
        toast.error('Failed to delete table')
      }
    } catch (err) {
      toast.error('Failed to delete table')
    } finally {
      setIsDeleting(null)
    }
  }

  const cancelDelete = () => {
    setShowDeleteConfirm(false)
    setTableToDelete(null)
  }

  const totalScans = qrCodes.reduce((sum, qr) => sum + qr.scans, 0)
  const avgScans = qrCodes.length > 0 ? Math.round(totalScans / qrCodes.length) : 0

  // Get the current base URL for display
  const currentBaseUrl = getAppBaseUrl()
  const isUsingProductionUrl = currentBaseUrl.includes('valanthir.com') || currentBaseUrl.includes('vercel.app')

  // Show loading state
  if (!restaurantId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">Please select a restaurant to manage QR codes</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="QR Code Management" subtitle="Generate and manage table QR codes for digital menus">
          <ActionButton
            variant="primary"
            size="md"
            onClick={generateAllQRCodes}
            disabled={isGeneratingAll}
            icon={isGeneratingAll ? <Loader2 className="w-5 h-5 animate-spin" /> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}
          >
            {isGeneratingAll ? 'Generating...' : 'Generate All'}
          </ActionButton>
        </PageHeader>

        {/* URL Warning Banner */}
        {!isUsingProductionUrl && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-amber-800">Development Mode Detected</h4>
                <p className="text-sm text-amber-700 mt-1">
                  QR codes are using: <code className="bg-amber-100 px-1 rounded">{currentBaseUrl}</code>
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  For production, set <code className="bg-amber-100 px-1 rounded">VITE_APP_URL</code> environment variable to your production domain.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Current Base URL Info */}
        <div className="bg-gray-100 rounded-lg px-4 py-2 mb-4 text-sm">
          <span className="text-gray-600">QR codes will link to: </span>
          <code className={`font-mono ${isUsingProductionUrl ? 'text-green-600' : 'text-amber-600'}`}>
            {currentBaseUrl}
          </code>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>} label="Total Tables" value={qrCodes.length} iconBg="bg-gradient-to-br from-orange-500 to-red-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Generated" value={qrCodes.filter(qr => qr.qrCode).length} iconBg="bg-gradient-to-br from-green-500 to-emerald-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>} label="Total Scans" value={totalScans} iconBg="bg-gradient-to-br from-blue-500 to-indigo-600" />
          <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} label="Avg Scans" value={avgScans} iconBg="bg-gradient-to-br from-purple-500 to-pink-600" />
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 mb-6">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading QR codes..." />
          </div>
        )}

        {/* QR Grid */}
        {!isLoading && qrCodes.length === 0 ? (
          <EmptyState
            icon={<svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
            title="No Tables Found"
            description="Add tables in 'Tables & Space' section to generate QR codes for digital menus."
          />
        ) : !isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {qrCodes.map((tableQR) => (
              <div
                key={tableQR.id}
                className="bg-white rounded-xl border-2 border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden group"
              >
                <div className="p-4">
                  {/* Header - aligned with Tables card style */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg mb-1">
                        Table {tableQR.tableNo}
                      </h3>
                      <div className="text-xs text-gray-500">{tableQR.floor}</div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wide text-gray-400">
                      QR Code
                    </span>
                  </div>

                  {/* QR preview */}
                  <div className="bg-gray-50 rounded-lg border border-dashed border-gray-200 p-4 mb-4 flex items-center justify-center min-h-[180px]">
                    {tableQR.qrCode ? (
                      <img
                        src={tableQR.qrCode}
                        alt={`QR for ${tableQR.tableNo}`}
                        className="w-full h-auto max-w-[160px]"
                      />
                    ) : (
                      <div className="text-center text-gray-400">
                        <svg
                          className="w-10 h-10 mx-auto mb-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                          />
                        </svg>
                        <p className="text-xs">Click Generate</p>
                      </div>
                    )}
                  </div>

                  {/* Meta info */}
                  <div className="grid grid-cols-2 gap-2 mb-4 text-xs sm:text-sm">
                    <div className="border border-gray-100 rounded-lg p-2 text-center">
                      <div className="text-gray-500 text-[11px]">Scans</div>
                      <div className="font-medium text-gray-900">{tableQR.scans}</div>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-2 text-center">
                      <div className="text-gray-500 text-[11px]">Generated</div>
                      <div className="font-medium text-gray-900 text-[11px]">
                        {tableQR.lastGenerated || 'Not yet'}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    {!tableQR.qrCode ? (
                      <>
                        <ActionButton
                          variant="primary"
                          size="sm"
                          fullWidth
                          onClick={() => generateQRCode(tableQR)}
                          disabled={isGenerating === tableQR.id}
                        >
                          {isGenerating === tableQR.id ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Generating...
                            </span>
                          ) : 'Generate QR'}
                        </ActionButton>
                        <ActionButton
                          variant="outline"
                          size="sm"
                          fullWidth
                          onClick={() => handleDeleteClick(tableQR)}
                          disabled={isDeleting === tableQR.id}
                          className="!text-red-600 hover:!bg-red-50 !border-red-200"
                        >
                          {isDeleting === tableQR.id ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Deleting...
                            </span>
                          ) : (
                            <span className="flex items-center justify-center gap-2">
                              <Trash2 className="w-4 h-4" />
                              Delete Table
                            </span>
                          )}
                        </ActionButton>
                      </>
                    ) : (
                      <>
                        <ActionButton
                          variant="primary"
                          size="sm"
                          fullWidth
                          onClick={() => downloadQRCode(tableQR)}
                        >
                          Download
                        </ActionButton>
                        <div className="grid grid-cols-3 gap-2">
                          <ActionButton
                            variant="outline"
                            size="sm"
                            fullWidth
                            onClick={() => printQRCode(tableQR)}
                          >
                            Print
                          </ActionButton>
                          <ActionButton
                            variant="outline"
                            size="sm"
                            fullWidth
                            onClick={() => regenerateQRCode(tableQR)}
                            disabled={isGenerating === tableQR.id}
                          >
                            {isGenerating === tableQR.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <RefreshCw className="w-4 h-4" />
                            )}
                          </ActionButton>
                          <ActionButton
                            variant="outline"
                            size="sm"
                            fullWidth
                            onClick={() => handleDeleteClick(tableQR)}
                            disabled={isDeleting === tableQR.id}
                            className="!text-red-600 hover:!bg-red-50 !border-red-200"
                          >
                            {isDeleting === tableQR.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </ActionButton>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Preview Modal */}
        {showPreview && selectedQR && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">QR Code Preview</p>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Table {selectedQR.tableNo}
                  </h3>
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div className="flex justify-center">
                  {selectedQR.qrCode && (
                    <img
                      src={selectedQR.qrCode}
                      alt="QR Code"
                      className="rounded-xl shadow-md max-w-[320px]"
                    />
                  )}
                </div>
                <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 text-sm break-all">
                  <div className="text-gray-500 mb-1">Menu URL</div>
                  <div className="font-mono text-gray-800 text-xs sm:text-sm">{selectedQR.menuUrl}</div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <ActionButton
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={() => downloadQRCode(selectedQR)}
                  >
                    Download
                  </ActionButton>
                  <ActionButton
                    variant="outline"
                    size="lg"
                    fullWidth
                    onClick={() => printQRCode(selectedQR)}
                  >
                    Print
                  </ActionButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && tableToDelete && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
              <div className="p-6">
                {/* Icon */}
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-8 h-8 text-red-600" />
                </div>

                {/* Title & Description */}
                <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                  Delete Table {tableToDelete.tableNo}?
                </h3>
                <p className="text-gray-600 text-center mb-6">
                  This table and its QR code will be moved to trash. You can restore it from Settings → Trash within 30 days.
                </p>

                {/* Table Info */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Table Number</span>
                    <span className="font-medium text-gray-900">{tableToDelete.tableNo}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-2">
                    <span className="text-gray-500">Floor/Space</span>
                    <span className="font-medium text-gray-900">{tableToDelete.floor}</span>
                  </div>
                  {tableToDelete.qrCode && (
                    <div className="flex items-center justify-between text-sm mt-2">
                      <span className="text-gray-500">QR Code</span>
                      <span className="font-medium text-green-600">Generated</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <ActionButton
                    variant="outline"
                    size="lg"
                    fullWidth
                    onClick={cancelDelete}
                    disabled={isDeleting === tableToDelete.id}
                  >
                    Cancel
                  </ActionButton>
                  <button
                    onClick={confirmDelete}
                    disabled={isDeleting === tableToDelete.id}
                    className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    {isDeleting === tableToDelete.id ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-5 h-5" />
                        Delete
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TablesQRCodes
