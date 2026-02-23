import { useState } from 'react'
import { useSupportTickets, useUpdateTicketStatus, useCreateTicketReply, useTicketDetails } from '@/hooks/api/useSupportTickets'

const Support = () => {
  const [filters, setFilters] = useState<{ status: 'all' | 'open' | 'in_progress' | 'resolved' | 'closed', priority: 'all' | 'medium' | 'high' | 'urgent' }>({ status: 'all', priority: 'all' })
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)

  const { tickets, loading, error, refetch } = useSupportTickets(filters)

  const openCount = tickets.filter(t => t.status === 'open').length
  const progressCount = tickets.filter(t => t.status === 'in_progress').length
  const urgentCount = tickets.filter(t => t.priority === 'urgent').length

  return (
    <>
      <div className="mb-4 md:mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Support Tickets</h1>
            <p className="text-sm md:text-base text-gray-600 mt-1">Manage customer support requests</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatsCard title="Open" value={openCount} color="bg-blue-100 text-blue-700" />
            <StatsCard title="In Progress" value={progressCount} color="bg-yellow-100 text-yellow-700" />
            <StatsCard title="Urgent" value={urgentCount} color="bg-red-100 text-red-700" />
            <StatsCard title="Total" value={tickets.length} color="bg-gray-100 text-gray-700" />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
              className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-brand-primary focus:border-brand-primary block p-2.5"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value as any })}
              className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-brand-primary focus:border-brand-primary block p-2.5"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="flex justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
            </div>
          ) : error ? (
            <div className="p-4 text-center text-red-500">Error: {error}</div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="block md:hidden space-y-3">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="bg-white rounded-lg border border-gray-200 p-4 active:bg-gray-50"
                    onClick={() => setSelectedTicketId(ticket.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="font-semibold text-brand-primary">{ticket.ticket_number}</div>
                      <div className="flex gap-2">
                        <PriorityBadge priority={ticket.priority} />
                        <StatusBadge status={ticket.status} />
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-900 mb-1">{ticket.restaurants?.name || 'Unknown Restaurant'}</div>
                    <div className="text-sm text-gray-600 line-clamp-2">{ticket.subject}</div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Ticket ID</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Tenant</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Priority</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Created</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {tickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setSelectedTicketId(ticket.id)}>
                        <td className="px-6 py-4 text-sm font-semibold text-brand-primary">{ticket.ticket_number}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{ticket.restaurants?.name || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 truncate max-w-xs">{ticket.subject}</td>
                        <td className="px-6 py-4"><PriorityBadge priority={ticket.priority} /></td>
                        <td className="px-6 py-4"><StatusBadge status={ticket.status} /></td>
                        <td className="px-6 py-4 text-sm text-gray-500">{new Date(ticket.created_at).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <button className="text-blue-600 hover:text-blue-800" title="View Details">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

        </div>

      {selectedTicketId && (
        <TicketDetailModal
          ticketId={selectedTicketId}
          onClose={() => setSelectedTicketId(null)}
          onStatusChange={refetch}
        />
      )}
    </>
  )
}

// Sub-components
const StatsCard = ({ title, value, color }: { title: string, value: number, color: string }) => (
  <div className={`rounded-xl p-3 md:p-4 border border-opacity-50 ${color.replace('text', 'border')}`}>
    <div className="text-xs md:text-sm opacity-75">{title}</div>
    <div className={`text-xl md:text-2xl font-bold ${color.split(' ')[1]}`}>{value}</div>
  </div>
)

const PriorityBadge = ({ priority }: { priority: string }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${priority === 'urgent' ? 'bg-red-100 text-red-700 border-red-200' :
      priority === 'high' ? 'bg-orange-100 text-orange-700 border-orange-200' :
        priority === 'medium' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
          'bg-green-100 text-green-700 border-green-200'
    }`}>
    {priority}
  </span>
)

const StatusBadge = ({ status }: { status: string }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${status === 'resolved' ? 'bg-green-100 text-green-700 border-green-200' :
      status === 'closed' ? 'bg-gray-100 text-gray-700 border-gray-200' :
        status === 'in_progress' ? 'bg-blue-100 text-blue-700 border-blue-200' :
          'bg-purple-100 text-purple-700 border-purple-200'
    }`}>
    {status.replace('_', ' ')}
  </span>
)

// Modal Component
const TicketDetailModal = ({ ticketId, onClose, onStatusChange }: { ticketId: string, onClose: () => void, onStatusChange: () => void }) => {
  const { ticket, replies, loading, error, refetch: refetchDetails } = useTicketDetails(ticketId)
  const { updateStatus, loading: statusLoading } = useUpdateTicketStatus()
  const { createReply, loading: replyLoading } = useCreateTicketReply()
  const [replyText, setReplyText] = useState('')

  const handleStatusChange = async (newStatus: any) => {
    await updateStatus(ticketId, newStatus)
    refetchDetails()
    onStatusChange()
  }

  const handleSendReply = async () => {
    if (!replyText.trim()) return
    await createReply(ticketId, replyText)
    setReplyText('')
    refetchDetails()
  }

  if (!ticket && loading) return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg">Loading...</div>
    </div>
  )

  if (!ticket) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 md:p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[95vh] md:max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-gray-200 flex justify-between items-start">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
              <h2 className="text-lg md:text-xl font-bold bg-gray-100 px-2 py-1 rounded">{ticket.ticket_number}</h2>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <h3 className="text-base md:text-lg font-semibold text-gray-900 truncate">{ticket.subject}</h3>
            <p className="text-xs md:text-sm text-gray-600 mt-1">
              from {ticket.restaurants?.name} • {new Date(ticket.created_at).toLocaleString()}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 ml-2 flex-shrink-0">
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          <div className="space-y-4 md:space-y-6">
            {/* Original Ticket */}
            <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-sm md:text-base text-gray-900">Original Request</span>
              </div>
              <p className="text-sm md:text-base text-gray-800 whitespace-pre-wrap">{ticket.description}</p>
            </div>

            {/* Replies */}
            {replies.map((reply) => (
              <div key={reply.id} className={`flex ${reply.author_type === 'support' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] md:max-w-[80%] rounded-lg p-3 md:p-4 shadow-sm border ${reply.author_type === 'support'
                    ? 'bg-blue-50 border-blue-100'
                    : 'bg-white border-gray-200'
                  }`}>
                  <div className="flex flex-wrap items-center gap-1 md:gap-2 mb-1">
                    <span className={`text-xs md:text-sm font-semibold ${reply.author_type === 'support' ? 'text-blue-700' : 'text-gray-900'
                      }`}>
                      {reply.author_type === 'support' ? 'Support Agent' : 'Customer'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(reply.created_at).toLocaleString()}
                    </span>
                    {reply.is_internal && (
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">Internal Note</span>
                    )}
                  </div>
                  <p className="text-sm md:text-base text-gray-800 whitespace-pre-wrap">{reply.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer / Status / Reply */}
        <div className="p-4 md:p-6 border-t border-gray-200 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 md:gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-sm font-medium text-gray-700">Change Status:</span>
              <select
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={statusLoading}
                className="text-xs md:text-sm border-gray-300 rounded-md shadow-sm focus:border-brand-primary focus:ring-brand-primary"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="waiting_customer">Waiting</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your reply..."
              className="flex-1 min-h-[60px] md:min-h-[80px] p-3 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent resize-none"
            />
            <button
              onClick={handleSendReply}
              disabled={replyLoading || !replyText.trim()}
              className="px-6 py-2 sm:py-0 bg-brand-primary text-white font-semibold rounded-lg hover:bg-brand-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px]"
            >
              Reply
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Support
