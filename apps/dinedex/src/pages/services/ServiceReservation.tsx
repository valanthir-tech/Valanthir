import { useState, useEffect, useMemo } from 'react'
import { PageHeader, StatsCard, TabGroup, ActionButton, EmptyState } from '@/components/ui'
import { useReservations } from '@/hooks/api/useReservations'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import type { ReservationStatus } from '@/lib/database.types'

// Inline Icon Components
const CalendarIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const ClockIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const TableIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
)

const PhoneIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
)

const SparklesIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
)

// New Reservation Form
interface NewReservationForm {
  guest_name: string
  guest_phone: string
  guest_email: string
  reservation_date: string
  reservation_time: string
  party_size: number
  special_requests: string
}

const ServiceReservation = () => {
  const { currentRestaurant } = useSupabaseAuth()
  const restaurantId = currentRestaurant?.id || ''
  
  const { 
    reservations: rawReservations, 
    isLoading, 
    error, 
    fetchReservations,
    createReservation,
    updateReservationStatus 
  } = useReservations({ 
    restaurantId,
    autoFetch: false 
  })

  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<NewReservationForm>({
    guest_name: '',
    guest_phone: '',
    guest_email: '',
    reservation_date: '',
    reservation_time: '',
    party_size: 2,
    special_requests: ''
  })

  // Fetch reservations on mount
  useEffect(() => {
    if (restaurantId) {
      fetchReservations()
    }
  }, [restaurantId, fetchReservations])

  // Generate booking number from ID
  const generateBookingNo = (id: string) => {
    return `RES-${id.slice(0, 6).toUpperCase()}`
  }

  // Transform reservations for display
  const reservations = useMemo(() => {
    return rawReservations.map(res => ({
      id: res.id,
      bookingNo: generateBookingNo(res.id),
      customerName: res.guest_name || res.customer?.name || 'Guest',
      phone: res.guest_phone || res.customer?.phone || 'N/A',
      email: res.guest_email || res.customer?.email || '',
      guests: res.party_size,
      date: res.reservation_date,
      time: res.reservation_time,
      tableNo: res.table?.name || `T-${res.table?.table_number || 'TBA'}`,
      status: res.status as ReservationStatus,
      specialRequest: res.special_requests || undefined,
      rawReservation: res
    }))
  }, [rawReservations])

  const handleConfirm = async (reservationId: string) => {
    await updateReservationStatus(reservationId, 'confirmed')
  }

  const handleReject = async (reservationId: string) => {
    await updateReservationStatus(reservationId, 'cancelled')
  }

  const handleCreateReservation = async () => {
    if (!formData.guest_name || !formData.reservation_date || !formData.reservation_time) {
      return
    }

    setIsSubmitting(true)
    try {
      await createReservation({
        guest_name: formData.guest_name,
        guest_phone: formData.guest_phone || null,
        guest_email: formData.guest_email || null,
        reservation_date: formData.reservation_date,
        reservation_time: formData.reservation_time,
        party_size: formData.party_size,
        special_requests: formData.special_requests || null,
        status: 'pending'
      })
      setShowModal(false)
      setFormData({
        guest_name: '',
        guest_phone: '',
        guest_email: '',
        reservation_date: '',
        reservation_time: '',
        party_size: 2,
        special_requests: ''
      })
    } catch (err) {
      console.error('Failed to create reservation:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusGradient = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'from-yellow-500 to-amber-600',
      confirmed: 'from-blue-500 to-indigo-600',
      seated: 'from-purple-500 to-pink-600',
      completed: 'from-green-500 to-emerald-600',
      cancelled: 'from-red-500 to-rose-600',
      no_show: 'from-gray-500 to-gray-600',
    }
    return colors[status] || 'from-gray-500 to-gray-600'
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      seated: 'bg-purple-100 text-purple-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      no_show: 'bg-gray-100 text-gray-600',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const filteredReservations = activeTab === 'all' ? reservations : reservations.filter(res => res.status === activeTab)

  const totalReservations = reservations.length
  const pendingReservations = reservations.filter(r => r.status === 'pending').length
  const confirmedReservations = reservations.filter(r => r.status === 'confirmed').length
  const totalGuests = reservations.reduce((sum, res) => sum + res.guests, 0)

  const tabs = [
    { id: 'all', label: `All (${reservations.length})` },
    { id: 'pending', label: `Pending (${reservations.filter(r => r.status === 'pending').length})` },
    { id: 'confirmed', label: `Confirmed (${reservations.filter(r => r.status === 'confirmed').length})` },
    { id: 'seated', label: `Seated (${reservations.filter(r => r.status === 'seated').length})` },
    { id: 'completed', label: `Completed (${reservations.filter(r => r.status === 'completed').length})` },
  ]

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <p className="text-red-500 mb-4">{error}</p>
          <ActionButton variant="primary" onClick={() => fetchReservations()}>
            Retry
          </ActionButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader title="Table Reservations" subtitle="Manage table bookings and reservations">
          <ActionButton variant="primary" size="md" onClick={() => setShowModal(true)} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
            New Reservation
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <StatsCard
            icon={<CalendarIcon className="w-5 h-5 md:w-6 md:h-6" />}
            label="Total Bookings"
            value={isLoading ? '...' : totalReservations}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <StatsCard
            icon={<ClockIcon className="w-5 h-5 md:w-6 md:h-6" />}
            label="Pending"
            value={isLoading ? '...' : pendingReservations}
            trend={pendingReservations > 0 ? 'Needs review' : undefined}
            trendType="neutral"
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Confirmed"
            value={isLoading ? '...' : confirmedReservations}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <StatsCard
            icon={<svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            label="Total Guests"
            value={isLoading ? '...' : totalGuests}
            iconBg="bg-gradient-to-br from-purple-500 to-pink-600"
          />
        </div>

        {/* Tabs */}
        <div className="mb-6 overflow-x-auto scrollbar-hide">
          <TabGroup tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} theme="orange" />
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        )}

        {/* Reservations Grid */}
        {!isLoading && filteredReservations.length === 0 ? (
          <EmptyState 
            icon={<CalendarIcon className="w-full h-full" />} 
            title="No Reservations" 
            description="No reservations match the selected filter." 
            actionLabel="New Reservation" 
            onAction={() => setShowModal(true)} 
          />
        ) : !isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReservations.map((reservation) => (
              <div key={reservation.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all overflow-hidden group">
                {/* Header */}
                <div className={`p-4 bg-gradient-to-br ${getStatusGradient(reservation.status)}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-black text-white">{reservation.bookingNo}</h3>
                      <p className="text-white/80 text-sm">{reservation.customerName}</p>
                    </div>
                    <div className="text-center bg-white/20 backdrop-blur-sm rounded-xl px-3 py-2">
                      <p className="text-xs text-white/80">Guests</p>
                      <p className="text-2xl font-black text-white">{reservation.guests}</p>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 space-y-3">
                  {/* Status Badge */}
                  <div className="flex justify-center">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${getStatusBadge(reservation.status)}`}>
                      {reservation.status.toUpperCase().replace('_', ' ')}
                    </span>
                  </div>

                  {/* Date & Time */}
                  <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-3">
                    <div className="flex items-center justify-center gap-3 text-sm">
                      <div className="flex items-center gap-1.5">
                        <CalendarIcon className="w-4 h-4 text-orange-600" />
                        <span className="font-bold text-gray-900">{reservation.date}</span>
                      </div>
                      <span className="text-gray-400">|</span>
                      <div className="flex items-center gap-1.5">
                        <ClockIcon className="w-4 h-4 text-orange-600" />
                        <span className="font-bold text-gray-900">{reservation.time}</span>
                      </div>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 flex items-center gap-1.5">
                        <TableIcon className="w-4 h-4" />
                        Table:
                      </span>
                      <span className="font-bold text-orange-600">{reservation.tableNo}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 flex items-center gap-1.5">
                        <PhoneIcon className="w-4 h-4" />
                        Phone:
                      </span>
                      <span className="font-medium text-gray-900">{reservation.phone}</span>
                    </div>
                  </div>

                  {/* Special Request */}
                  {reservation.specialRequest && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                      <p className="text-xs font-bold text-yellow-800 mb-1 flex items-center gap-1.5">
                        <SparklesIcon className="w-3.5 h-3.5" />
                        Special Request:
                      </p>
                      <p className="text-xs text-yellow-700">{reservation.specialRequest}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {reservation.status === 'pending' && (
                      <>
                        <ActionButton 
                          variant="primary" 
                          size="sm" 
                          fullWidth 
                          className="!from-green-500 !to-emerald-600"
                          onClick={() => handleConfirm(reservation.id)}
                        >
                          Confirm
                        </ActionButton>
                        <ActionButton 
                          variant="outline" 
                          size="sm" 
                          fullWidth 
                          className="!border-red-500 !text-red-600"
                          onClick={() => handleReject(reservation.id)}
                        >
                          Reject
                        </ActionButton>
                      </>
                    )}
                    {reservation.status === 'confirmed' && (
                      <>
                        <ActionButton variant="primary" size="sm" fullWidth>Edit</ActionButton>
                        <ActionButton variant="outline" size="sm" fullWidth>Remind</ActionButton>
                      </>
                    )}
                    {(reservation.status === 'seated' || reservation.status === 'completed') && (
                      <ActionButton variant="primary" size="sm" fullWidth className="col-span-2">View Details</ActionButton>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* New Reservation Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-xl font-bold text-gray-900">New Reservation</h2>
                <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Guest Name *</label>
                    <input 
                      type="text" 
                      placeholder="Enter name" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.guest_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, guest_name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone *</label>
                    <input 
                      type="tel" 
                      placeholder="+977" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.guest_phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, guest_phone: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                  <input 
                    type="email" 
                    placeholder="email@example.com" 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                    value={formData.guest_email}
                    onChange={(e) => setFormData(prev => ({ ...prev, guest_email: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
                    <input 
                      type="date" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.reservation_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, reservation_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Time *</label>
                    <input 
                      type="time" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.reservation_time}
                      onChange={(e) => setFormData(prev => ({ ...prev, reservation_time: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Guests *</label>
                    <input 
                      type="number" 
                      min="1" 
                      placeholder="2" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400"
                      value={formData.party_size}
                      onChange={(e) => setFormData(prev => ({ ...prev, party_size: parseInt(e.target.value) || 2 }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Special Requests</label>
                  <textarea 
                    placeholder="Any special requests..." 
                    rows={3} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none"
                    value={formData.special_requests}
                    onChange={(e) => setFormData(prev => ({ ...prev, special_requests: e.target.value }))}
                  />
                </div>
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton 
                  variant="primary" 
                  size="lg" 
                  fullWidth 
                  onClick={handleCreateReservation}
                  disabled={isSubmitting || !formData.guest_name || !formData.reservation_date || !formData.reservation_time}
                >
                  {isSubmitting ? 'Creating...' : 'Create Reservation'}
                </ActionButton>
                <ActionButton variant="outline" size="lg" onClick={() => setShowModal(false)}>Cancel</ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ServiceReservation
