import { useState, useEffect, useMemo } from 'react'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState, Loader } from '@/components/ui'
import { FilterBar, FilterSelect } from '@/components/ui/FilterBar'
import { useTables } from '@/hooks/api/useTables'
import { useSpaces } from '@/hooks/api/useSpaces'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useRestaurantData } from '@/contexts/RestaurantDataContext'
import { useToast } from '@/contexts/ToastContext'
import Checkbox from '@/components/shared/Checkbox'
import QRCode from 'qrcode'
import type { TableStatus } from '@/lib/database.types'

const getAppBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  return ''
}

const ServiceTablesSpaces = () => {
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const { refreshTables } = useRestaurantData()
  const restaurantId = currentRestaurant?.id || ''
  const [activeTab, setActiveTab] = useState<'spaces' | 'tables' | 'qr'>('spaces')

  // Tables hook
  const {
    tables: rawTables,
    spaces: tableSpaces,
    isLoading: tablesLoading,
    error: tablesError,
    fetchTables,
    fetchSpaces: fetchTableSpaces,
    createTable,
    updateTable,
    updateTableStatus,
    deleteTable,
    getTableStats,
    generateQRToken,
    regenerateQRToken,
    bulkUpdateTableStatus,
    bulkDeleteTables,
    uploadQRCodeImage,
  } = useTables({ restaurantId, autoFetch: false })

  // Spaces hook
  const {
    spaces: rawSpaces,
    isLoading: spacesLoading,
    error: spacesError,
    fetchSpaces,
    createSpace,
    updateSpace,
    deleteSpace,
    getSpaceStats,
    getFloors,
  } = useSpaces({ restaurantId, autoFetch: false })

  useEffect(() => {
    if (restaurantId) {
      fetchTables()
      fetchTableSpaces()
      fetchSpaces()
    }
  }, [restaurantId])

  // Spaces state
  const [showSpaceModal, setShowSpaceModal] = useState(false)
  const [showEditSpaceModal, setShowEditSpaceModal] = useState(false)
  const [editingSpace, setEditingSpace] = useState<any>(null)
  const [spaceFormData, setSpaceFormData] = useState({
    name: '',
    description: '',
    capacity: 0,
    floor_number: 0,
    features: '',
  })

  // Transform spaces
  const spaces = useMemo(() => {
    return rawSpaces.map(space => ({
      ...space,
      floor: space.floor_number === 0 ? 'Ground Floor' : space.floor_number === 1 ? 'First Floor' : space.floor_number === -1 ? 'Rooftop' : `Floor ${space.floor_number}`,
      features: space.description ? space.description.split(',').map(f => f.trim()).filter(Boolean) : []
    }))
  }, [rawSpaces])

  const spaceStats = getSpaceStats()

  const handleCreateSpace = async () => {
    if (!spaceFormData.name) {
      toast.error('Space name is required')
      return
    }
    const result = await createSpace({
      name: spaceFormData.name,
      description: spaceFormData.features || spaceFormData.description || null,
      capacity: spaceFormData.capacity || null,
      floor_number: spaceFormData.floor_number,
      sort_order: spaces.length + 1
    })
    if (result) {
      toast.success('Space created successfully')
      setShowSpaceModal(false)
      setSpaceFormData({ name: '', description: '', capacity: 0, floor_number: 0, features: '' })
    }
  }

  const handleUpdateSpace = async () => {
    if (!editingSpace || !spaceFormData.name) return
    const result = await updateSpace(editingSpace.id, {
      name: spaceFormData.name,
      description: spaceFormData.features || spaceFormData.description || null,
      capacity: spaceFormData.capacity || null,
      floor_number: spaceFormData.floor_number
    })
    if (result) {
      toast.success('Space updated successfully')
      setShowEditSpaceModal(false)
      setEditingSpace(null)
      setSpaceFormData({ name: '', description: '', capacity: 0, floor_number: 0, features: '' })
    }
  }

  const handleDeleteSpace = async (spaceId: string) => {
    if (!confirm('Are you sure you want to delete this space?')) return
    const result = await deleteSpace(spaceId)
    if (result.success) {
      toast.success('Space deleted successfully')
    } else {
      toast.error(result.error || 'Failed to delete space')
    }
  }

  // Tables state
  const [showTableModal, setShowTableModal] = useState(false)
  const [showEditTableModal, setShowEditTableModal] = useState(false)
  const [editingTable, setEditingTable] = useState<any>(null)
  const [selectedTables, setSelectedTables] = useState<Set<string>>(new Set())
  const [isBulkMode, setIsBulkMode] = useState(false)
  const [tableFormData, setTableFormData] = useState({
    table_number: '',
    capacity: 2,
    space_id: '',
    status: 'available' as TableStatus
  })
  const [selectedFloor, setSelectedFloor] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  const tables = useMemo(() => {
    return rawTables.map(table => ({
      ...table,
      floor: table.space?.name || 'Unassigned',
    }))
  }, [rawTables])

  const filteredTables = tables.filter((table) => {
    const tableFloor = table.floor || 'Unassigned'
    const floorMatch = selectedFloor === 'all' || tableFloor === selectedFloor
    const statusMatch = selectedStatus === 'all' || table.status === selectedStatus
    return floorMatch && statusMatch
  })

  const tableStats = getTableStats()

  const handleCreateTable = async () => {
    if (!tableFormData.table_number) {
      toast.error('Table number is required')
      return
    }
    const result = await createTable({
      table_number: parseInt(tableFormData.table_number, 10),
      capacity: tableFormData.capacity,
      space_id: tableFormData.space_id || null,
      status: tableFormData.status
    })
    if (result) {
      toast.success('Table created successfully')
      setShowTableModal(false)
      setTableFormData({ table_number: '', capacity: 2, space_id: '', status: 'available' })
      // Refresh tables in context so POS can see the new table
      await refreshTables()
    }
  }

  const handleUpdateTable = async () => {
    if (!editingTable) return
    const result = await updateTable(editingTable.id, {
      table_number: parseInt(tableFormData.table_number, 10),
      capacity: tableFormData.capacity,
      space_id: tableFormData.space_id || null,
      status: tableFormData.status
    })
    if (result) {
      toast.success('Table updated successfully')
      setShowEditTableModal(false)
      setEditingTable(null)
      setTableFormData({ table_number: '', capacity: 2, space_id: '', status: 'available' })
      // Refresh tables in context
      await refreshTables()
    }
  }

  const handleBulkStatusUpdate = async (status: TableStatus) => {
    if (selectedTables.size === 0) return
    const success = await bulkUpdateTableStatus(Array.from(selectedTables), status)
    if (success) {
      toast.success(`Updated ${selectedTables.size} table(s) status`)
      setSelectedTables(new Set())
      setIsBulkMode(false)
    }
  }

  const handleBulkDelete = async () => {
    if (selectedTables.size === 0) return
    if (!confirm(`Delete ${selectedTables.size} table(s)?`)) return
    const success = await bulkDeleteTables(Array.from(selectedTables))
    if (success) {
      toast.success(`Deleted ${selectedTables.size} table(s)`)
      setSelectedTables(new Set())
      setIsBulkMode(false)
    }
  }

  // QR Codes state
  const [selectedQR, setSelectedQR] = useState<any>(null)
  const [showQRPreview, setShowQRPreview] = useState(false)
  const [isGeneratingQR, setIsGeneratingQR] = useState<string | null>(null)

  const qrCodes = useMemo(() => {
    return tables.map(table => {
      const space = tableSpaces.find(s => s.id === table.space_id)
      const menuUrl = `${getAppBaseUrl()}/customer/entry?table=${table.id}&tableNo=${table.table_number}`
      return {
        id: table.id,
        tableNo: table.table_number,
        floor: space?.name || 'Unassigned',
        qrCode: (table as any).qr_code_url || '', // Use database URL
        menuUrl,
        lastGenerated: (table as any).qr_code_generated_at?.split('T')[0] || '',
        scans: (table as any).qr_scan_count || 0,
        token: table.qr_code_token
      }
    })
  }, [tables, tableSpaces])

  const generateQRCode = async (table: any) => {
    setIsGeneratingQR(table.id)
    try {
      // Generate or regenerate token
      let token = table.token
      if (!token) {
        token = await generateQRToken(table.id)
        if (!token) {
          toast.error('Failed to generate QR token')
          setIsGeneratingQR(null)
          return
        }
      }

      const menuUrl = `${getAppBaseUrl()}/customer/entry?table=${table.id}&tableNo=${table.table_number}`

      const tempCanvas = document.createElement('canvas')
      await QRCode.toCanvas(tempCanvas, menuUrl, {
        width: 320,
        margin: 1,
        color: { dark: '#000000', light: '#FFFFFF' }
      })

      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        setIsGeneratingQR(null)
        return
      }

      // Minimal layout: light background with a white card so edges are visible on white paper
      canvas.width = 480
      canvas.height = 540

      // Outer background
      ctx.fillStyle = '#F3F4F6' // gray-100
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Inner white card
      const cardX = 32
      const cardY = 24
      const cardWidth = canvas.width - cardX * 2
      const cardHeight = canvas.height - cardY * 2
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(cardX, cardY, cardWidth, cardHeight)

      // Draw QR code centered
      const qrSize = 320
      const qrX = (canvas.width - qrSize) / 2
      const qrY = cardY + 40
      ctx.drawImage(tempCanvas, qrX, qrY, qrSize, qrSize)

      // Table label text below QR
      ctx.fillStyle = '#111827' // neutral dark
      ctx.font = 'bold 28px Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`Table ${table.tableNo}`, canvas.width / 2, qrY + qrSize + 40)

      const qrDataUrl = canvas.toDataURL('image/png')

      // Upload to Supabase storage and update database
      const publicUrl = await uploadQRCodeImage(table.id, qrDataUrl)

      if (publicUrl) {
        // Refresh tables to get updated data
        await fetchTables()
        setSelectedQR({ ...table, qrCode: publicUrl })
        setShowQRPreview(true)
        toast.success('QR code generated and saved!')
      } else {
        toast.error('Failed to save QR code')
      }
    } catch (error) {
      console.error('Error generating QR code:', error)
      toast.error('Failed to generate QR code')
    } finally {
      setIsGeneratingQR(null)
    }
  }

  const regenerateQRCode = async (table: any) => {
    const token = await regenerateQRToken(table.id)
    if (token) {
      await generateQRCode({ ...table, token })
    }
  }

  const downloadQRCode = async (table: any) => {
    if (!table.qrCode) return

    try {
      const response = await fetch(table.qrCode, {
        method: 'GET',
        mode: 'cors',
      })

      if (!response.ok) throw new Error('Network response was not ok')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `QR-Table-${table.tableNo}.png`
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

  const printQRCode = (table: any) => {
    if (!table.qrCode) return
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`<html><head><title>QR Code - Table ${table.tableNo}</title><style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;font-family:Arial,sans-serif;}.qr-container{text-align:center;padding:40px;border:2px solid #000;}h1{margin-bottom:20px;}img{margin:20px 0;}p{margin:10px 0;}</style></head><body><div class="qr-container"><h1>Table ${table.tableNo}</h1><img src="${table.qrCode}" alt="QR Code"/><p><strong>Scan to view menu</strong></p><p>${table.floor}</p></div></body></html>`)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const totalScans = qrCodes.reduce((sum, qr) => sum + qr.scans, 0)
  const avgScans = qrCodes.length > 0 ? Math.round(totalScans / qrCodes.length) : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        <PageHeader
          title="Tables & Spaces Management"
          subtitle="Manage dining spaces, tables, and QR codes"
        >
          {activeTab === 'spaces' && (
            <ActionButton variant="primary" size="md" onClick={() => setShowSpaceModal(true)}>
              Add Space
            </ActionButton>
          )}
          {activeTab === 'tables' && (
            <ActionButton variant="primary" size="md" onClick={() => setShowTableModal(true)}>
              Add Table
            </ActionButton>
          )}
        </PageHeader>

        <TabGroup
          tabs={[
            { id: 'spaces', label: 'Spaces' },
            { id: 'tables', label: 'Tables' },
            { id: 'qr', label: 'QR Codes' },
          ]}
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab as typeof activeTab)}
          theme="orange"
          className="mb-6"
        />

        {activeTab === 'spaces' && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>} label="Total Spaces" value={spaceStats.total} iconBg="bg-gradient-to-br from-orange-500 to-red-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Available" value={spaceStats.available} iconBg="bg-gradient-to-br from-green-500 to-emerald-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} label="Total Capacity" value={spaceStats.totalCapacity} iconBg="bg-gradient-to-br from-blue-500 to-indigo-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>} label="Total Tables" value={spaceStats.totalTables} iconBg="bg-gradient-to-br from-purple-500 to-pink-600" />
            </div>
            {spacesLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader text="Loading spaces..." />
              </div>
            ) : spaces.length === 0 ? (
              <EmptyState title="No Spaces Found" description="Create your first dining space" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {spaces.map((space) => (
                  <div key={space.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden">
                    <div className="p-5 bg-gradient-to-br from-orange-500 to-red-600">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-1">{space.name}</h3>
                          <p className="text-white/80 text-sm">{space.floor}</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-5 space-y-4">
                      <p className="text-sm text-gray-600">{space.description || 'No description'}</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-orange-50 rounded-xl p-3 text-center">
                          <p className="text-xs text-gray-600 mb-1">Capacity</p>
                          <p className="text-2xl font-bold text-orange-600">{space.capacity || 0}</p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-3 text-center">
                          <p className="text-xs text-gray-600 mb-1">Tables</p>
                          <p className="text-2xl font-bold text-blue-600">{space.tables_count || 0}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-3 border-t border-gray-100">
                        <ActionButton variant="primary" size="sm" fullWidth onClick={() => {
                          setEditingSpace(space)
                          setSpaceFormData({
                            name: space.name,
                            description: space.description || '',
                            capacity: space.capacity || 0,
                            floor_number: space.floor_number || 0,
                            features: space.features.join(', ') || ''
                          })
                          setShowEditSpaceModal(true)
                        }}>Edit</ActionButton>
                        <ActionButton variant="danger" size="sm" fullWidth onClick={() => handleDeleteSpace(space.id)}>Delete</ActionButton>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {activeTab === 'tables' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex gap-2">
                <ActionButton variant="primary" size="md" onClick={() => setShowTableModal(true)}>Add Table</ActionButton>
                <ActionButton variant="outline" size="md" onClick={() => setIsBulkMode(!isBulkMode)}>
                  {isBulkMode ? 'Cancel' : 'Bulk Select'}
                </ActionButton>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>} label="Total Tables" value={tableStats.total} iconBg="bg-gradient-to-br from-orange-500 to-red-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Available" value={tableStats.available} iconBg="bg-gradient-to-br from-green-500 to-emerald-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Occupied" value={tableStats.occupied} iconBg="bg-gradient-to-br from-red-500 to-rose-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} label="Reserved" value={tableStats.reserved} iconBg="bg-gradient-to-br from-blue-500 to-indigo-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>} label="Cleaning" value={tableStats.cleaning} iconBg="bg-gradient-to-br from-yellow-500 to-amber-600" />
            </div>
            <FilterBar className="mb-6">
              <FilterSelect label="Floor:" value={selectedFloor} onChange={setSelectedFloor} options={[
                { value: 'all', label: 'All Floors' },
                ...Array.from(new Set(tables.map(t => t.floor))).map(f => ({ value: f, label: f }))
              ]} />
              <FilterSelect label="Status:" value={selectedStatus} onChange={setSelectedStatus} options={[
                { value: 'all', label: 'All Status' },
                { value: 'available', label: 'Available' },
                { value: 'occupied', label: 'Occupied' },
                { value: 'reserved', label: 'Reserved' },
                { value: 'cleaning', label: 'Cleaning' }
              ]} />
            </FilterBar>
            {isBulkMode && selectedTables.size > 0 && (
              <div className="sticky bottom-0 left-0 right-0 bg-white p-4 border-t border-gray-100 shadow-lg flex items-center justify-between z-20 mb-6">
                <span className="text-sm font-medium text-gray-700">{selectedTables.size} table(s) selected</span>
                <div className="flex gap-2">
                  <ActionButton variant="outline" size="sm" onClick={() => handleBulkStatusUpdate('available')}>Mark Available</ActionButton>
                  <ActionButton variant="outline" size="sm" onClick={() => handleBulkStatusUpdate('occupied')}>Mark Occupied</ActionButton>
                  <ActionButton variant="outline" size="sm" onClick={() => handleBulkStatusUpdate('reserved')}>Mark Reserved</ActionButton>
                  <ActionButton variant="outline" size="sm" onClick={() => handleBulkStatusUpdate('cleaning')}>Mark Cleaning</ActionButton>
                  <ActionButton variant="outline" size="sm" onClick={handleBulkDelete} className="hover:!border-red-500 hover:!text-red-600">Delete</ActionButton>
                </div>
              </div>
            )}
            {tablesLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader text="Loading tables..." />
              </div>
            ) : filteredTables.length === 0 ? (
              <EmptyState title="No Tables Found" description="Create your first table" />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredTables.map((table) => (
                  <div key={table.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden group">
                    <div className={`relative h-28 bg-gradient-to-br ${table.status === 'available' ? 'from-green-500 to-emerald-600' :
                      table.status === 'occupied' ? 'from-red-500 to-rose-600' :
                        table.status === 'reserved' ? 'from-blue-500 to-indigo-600' :
                          'from-yellow-500 to-amber-600'
                      } p-4 flex items-center justify-center`}>
                      <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                        <span className="text-white text-2xl font-bold">{table.table_number}</span>
                      </div>
                      {isBulkMode && (
                        <div className="absolute top-2 left-2">
                          <Checkbox checked={selectedTables.has(table.id)} onChange={(e) => {
                            const newSet = new Set(selectedTables)
                            if (e.target.checked) newSet.add(table.id)
                            else newSet.delete(table.id)
                            setSelectedTables(newSet)
                          }} />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => {
                          setEditingTable(table)
                          setTableFormData({
                            table_number: String(table.table_number),
                            capacity: table.capacity || 2,
                            space_id: table.space_id || '',
                            status: table.status
                          })
                          setShowEditTableModal(true)
                        }} className="p-1.5 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/40">
                          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => {
                          if (confirm('Delete this table?')) deleteTable(table.id)
                        }} className="p-1.5 bg-red-500/50 backdrop-blur-sm rounded-lg hover:bg-red-500/80">
                          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-gray-900 text-sm">Table {table.table_number}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${table.status === 'available' ? 'bg-green-100 text-green-700 border-green-200' :
                          table.status === 'occupied' ? 'bg-red-100 text-red-700 border-red-200' :
                            table.status === 'reserved' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                              'bg-yellow-100 text-yellow-700 border-yellow-200'
                          }`}>{table.status}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">Capacity: {table.capacity}</p>
                      <p className="text-xs text-gray-500">{table.floor}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {activeTab === 'qr' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <ActionButton variant="primary" size="md" onClick={() => {
                qrCodes.forEach(qr => {
                  if (!qr.qrCode) generateQRCode(qr)
                })
              }}>Generate All Missing</ActionButton>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>} label="QR Codes" value={qrCodes.length} iconBg="bg-gradient-to-br from-orange-500 to-red-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>} label="Total Scans" value={totalScans} iconBg="bg-gradient-to-br from-blue-500 to-indigo-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} label="Avg Scans" value={avgScans} iconBg="bg-gradient-to-br from-green-500 to-emerald-600" />
              <StatsCard icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Generated" value={qrCodes.filter(qr => qr.qrCode).length} iconBg="bg-gradient-to-br from-purple-500 to-pink-600" />
            </div>
            {tablesLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader text="Loading QR codes..." />
              </div>
            ) : qrCodes.length === 0 ? (
              <EmptyState title="No Tables Found" description="Add tables to generate QR codes" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {qrCodes.map((table) => (
                  <div
                    key={table.id}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all overflow-hidden"
                  >
                    <div className="relative h-24 bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                      <div className="w-16 h-16 bg-white/5 border border-white/15 rounded-2xl flex items-center justify-center">
                        <span className="text-white text-2xl font-semibold">{table.tableNo}</span>
                      </div>
                      <p className="absolute bottom-3 text-xs text-white/70">{table.floor}</p>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="bg-gray-50 rounded-xl border border-dashed border-gray-200 p-4 flex items-center justify-center min-h-[180px]">
                        {table.qrCode ? (
                          <img
                            src={table.qrCode}
                            alt={`QR for Table ${table.tableNo}`}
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
                            <p className="text-xs text-gray-500">Click Generate</p>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="border border-gray-100 rounded-lg p-2">
                          <div className="text-xs text-gray-500">Scans</div>
                          <div className="font-medium text-gray-900">{table.scans}</div>
                        </div>
                        <div className="border border-gray-100 rounded-lg p-2">
                          <div className="text-xs text-gray-500">Last generated</div>
                          <div className="font-medium text-gray-900 text-xs">
                            {table.lastGenerated || 'Never'}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {!table.qrCode ? (
                          <ActionButton
                            variant="primary"
                            size="sm"
                            fullWidth
                            onClick={() => generateQRCode(table)}
                          >
                            Generate QR
                          </ActionButton>
                        ) : (
                          <>
                            <ActionButton
                              variant="primary"
                              size="sm"
                              fullWidth
                              onClick={() => downloadQRCode(table)}
                            >
                              Download
                            </ActionButton>
                            <div className="grid grid-cols-2 gap-2">
                              <ActionButton
                                variant="outline"
                                size="sm"
                                fullWidth
                                onClick={() => regenerateQRCode(table)}
                              >
                                Regenerate
                              </ActionButton>
                              <ActionButton
                                variant="outline"
                                size="sm"
                                fullWidth
                                onClick={() => printQRCode(table)}
                              >
                                Print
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
          </div>
        )}

        {/* QR Preview Modal */}
        {showQRPreview && selectedQR && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
              <div className="sticky top-0 bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-4 rounded-t-2xl flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold">QR Code Preview</h3>
                  <p className="text-orange-100 text-sm">Table {selectedQR.tableNo}</p>
                </div>
                <button onClick={() => setShowQRPreview(false)} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="p-6">
                <div className="flex justify-center mb-6">
                  {selectedQR.qrCode && <img src={selectedQR.qrCode} alt="QR Code" className="rounded-xl shadow-lg max-w-[320px]" />}
                </div>
                <div className="bg-gray-50 rounded-xl p-4 mb-6 text-sm break-all">
                  <div className="text-gray-500 mb-1">Menu URL</div>
                  <div className="font-mono text-gray-800">{selectedQR.menuUrl}</div>
                </div>
                <div className="flex gap-3">
                  <ActionButton variant="primary" size="lg" fullWidth onClick={() => downloadQRCode(selectedQR)}>Download</ActionButton>
                  <ActionButton variant="outline" size="lg" fullWidth onClick={() => printQRCode(selectedQR)}>Print</ActionButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Space Modal */}
        {showSpaceModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Add New Space</h2>
                <button onClick={() => setShowSpaceModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Space Name *</label>
                  <input type="text" placeholder="e.g., VIP Lounge" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.name} onChange={(e) => setSpaceFormData(prev => ({ ...prev, name: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea placeholder="Brief description..." rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none" value={spaceFormData.description} onChange={(e) => setSpaceFormData(prev => ({ ...prev, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Capacity</label>
                    <input type="number" placeholder="0" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.capacity || ''} onChange={(e) => setSpaceFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 0 }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Floor</label>
                    <select className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.floor_number} onChange={(e) => setSpaceFormData(prev => ({ ...prev, floor_number: parseInt(e.target.value) }))}>
                      <option value={0}>Ground Floor</option>
                      <option value={1}>First Floor</option>
                      <option value={2}>Second Floor</option>
                      <option value={-1}>Rooftop</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Features</label>
                  <input type="text" placeholder="AC, WiFi, TV (comma separated)" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.features} onChange={(e) => setSpaceFormData(prev => ({ ...prev, features: e.target.value }))} />
                </div>
              </div>
              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="primary" size="lg" fullWidth onClick={handleCreateSpace} disabled={!spaceFormData.name}>Save Space</ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => setShowSpaceModal(false)}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Edit Space Modal */}
        {showEditSpaceModal && editingSpace && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Edit Space</h2>
                <button onClick={() => { setShowEditSpaceModal(false); setEditingSpace(null); }} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Space Name *</label>
                  <input type="text" placeholder="e.g., VIP Lounge" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.name} onChange={(e) => setSpaceFormData(prev => ({ ...prev, name: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea placeholder="Brief description..." rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none" value={spaceFormData.description} onChange={(e) => setSpaceFormData(prev => ({ ...prev, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Capacity</label>
                    <input type="number" placeholder="0" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.capacity || ''} onChange={(e) => setSpaceFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 0 }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Floor</label>
                    <select className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.floor_number} onChange={(e) => setSpaceFormData(prev => ({ ...prev, floor_number: parseInt(e.target.value) }))}>
                      <option value={0}>Ground Floor</option>
                      <option value={1}>First Floor</option>
                      <option value={2}>Second Floor</option>
                      <option value={-1}>Rooftop</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Features</label>
                  <input type="text" placeholder="AC, WiFi, TV (comma separated)" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400" value={spaceFormData.features} onChange={(e) => setSpaceFormData(prev => ({ ...prev, features: e.target.value }))} />
                </div>
              </div>
              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="primary" size="lg" fullWidth onClick={handleUpdateSpace} disabled={!spaceFormData.name}>Save Changes</ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => { setShowEditSpaceModal(false); setEditingSpace(null); }}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}

        {/* Add Table Modal */}
        {showTableModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Add New Table</h2>
                <button onClick={() => setShowTableModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleCreateTable(); }} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Table Number *</label>
                  <input type="text" value={tableFormData.table_number} onChange={(e) => setTableFormData({ ...tableFormData, table_number: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none" placeholder="e.g., 1, T1, A1" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Capacity *</label>
                  <input type="number" value={tableFormData.capacity} onChange={(e) => setTableFormData({ ...tableFormData, capacity: parseInt(e.target.value) || 2 })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none" min="1" max="20" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Space/Area</label>
                  <select value={tableFormData.space_id} onChange={(e) => setTableFormData({ ...tableFormData, space_id: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none bg-white">
                    <option value="">Select a space</option>
                    {rawSpaces.map((space) => (
                      <option key={space.id} value={space.id}>{space.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select value={tableFormData.status} onChange={(e) => setTableFormData({ ...tableFormData, status: e.target.value as TableStatus })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none bg-white">
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="reserved">Reserved</option>
                    <option value="cleaning">Cleaning</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <ActionButton type="button" variant="secondary" fullWidth onClick={() => setShowTableModal(false)}>Cancel</ActionButton>
                  <ActionButton type="submit" variant="primary" fullWidth disabled={!tableFormData.table_number}>Create Table</ActionButton>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Table Modal */}
        {showEditTableModal && editingTable && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Edit Table</h2>
                <button onClick={() => { setShowEditTableModal(false); setEditingTable(null); }} className="p-2 hover:bg-gray-100 rounded-full">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleUpdateTable(); }} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Table Number *</label>
                  <input type="text" value={tableFormData.table_number} onChange={(e) => setTableFormData({ ...tableFormData, table_number: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Capacity *</label>
                  <input type="number" value={tableFormData.capacity} onChange={(e) => setTableFormData({ ...tableFormData, capacity: parseInt(e.target.value) || 2 })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none" min="1" max="20" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Space/Area</label>
                  <select value={tableFormData.space_id} onChange={(e) => setTableFormData({ ...tableFormData, space_id: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none bg-white">
                    <option value="">Select a space</option>
                    {rawSpaces.map((space) => (
                      <option key={space.id} value={space.id}>{space.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select value={tableFormData.status} onChange={(e) => setTableFormData({ ...tableFormData, status: e.target.value as TableStatus })} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none bg-white">
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="reserved">Reserved</option>
                    <option value="cleaning">Cleaning</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <ActionButton type="button" variant="secondary" fullWidth onClick={() => { setShowEditTableModal(false); setEditingTable(null); }}>Cancel</ActionButton>
                  <ActionButton type="submit" variant="primary" fullWidth disabled={!tableFormData.table_number}>Save Changes</ActionButton>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ServiceTablesSpaces

