import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, ActionButton, EmptyState, TabGroup, CustomSelect, Loader } from '@/components/ui'
import { MetricCard } from '@/components/dashboard'
import { useToast } from '@/contexts/ToastContext'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { useSupport } from '@/hooks/api'
import type { SupportTicket } from '@/hooks/api/useSupport'

const SupportFeedback = () => {
  const navigate = useNavigate()
  const toast = useToast()
  const { currentRestaurant } = useSupabaseAuth()
  const { tickets, isLoading, stats, createTicket, updateTicketStatus } = useSupport({
    restaurantId: currentRestaurant?.id || ''
  })

  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')

  // Form States
  const [issueType, setIssueType] = useState('')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical' | ''>('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmitFeedback = async () => {
    if (!issueType || !subject.trim() || !description.trim() || !priority) {
      toast.error('Missing Fields', 'Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    const newTicket = await createTicket({
      issueType,
      subject: subject.trim(),
      description: description.trim(),
      priority: priority as 'Low' | 'Medium' | 'High' | 'Critical'
    })
    setIsSubmitting(false)

    if (newTicket) {
      toast.success('Ticket Created', `Ticket ${newTicket.ticketNo} has been created successfully!`)
      setShowFeedbackModal(false)
      resetForm()
    } else {
      toast.error('Submission Failed', 'Failed to create support ticket')
    }
  }

  const resetForm = () => {
    setIssueType('')
    setSubject('')
    setDescription('')
    setPriority('')
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open': return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'In Progress': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Resolved': return 'bg-green-100 text-green-700 border-green-200'
      case 'Closed': return 'bg-gray-100 text-gray-700 border-gray-200'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-700'
      case 'High': return 'bg-orange-100 text-orange-700'
      case 'Medium': return 'bg-yellow-100 text-yellow-700'
      case 'Low': return 'bg-green-100 text-green-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const filteredTickets = tickets.filter(ticket =>
    filterStatus === 'all' || ticket.status === filterStatus
  )

  const tabs = [
    { id: 'all', label: `All (${stats.total})` },
    { id: 'Open', label: `Open (${stats.open})` },
    { id: 'In Progress', label: `In Progress (${stats.inProgress})` },
    { id: 'Resolved', label: `Resolved (${stats.resolved})` },
    { id: 'Closed', label: `Closed (${tickets.filter(t => t.status === 'Closed').length})` },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 md:p-6 lg:p-8">
        {/* Header */}
        <PageHeader
          title="Support & Feedback"
          subtitle="Get help and share your feedback with our team"
          backLink="/settings"
        >
          <ActionButton
            variant="primary"
            size="md"
            onClick={() => setShowFeedbackModal(true)}
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            New Ticket
          </ActionButton>
        </PageHeader>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            label="Total Tickets"
            value={isLoading ? '...' : stats.total}
            iconBg="bg-gradient-to-br from-orange-500 to-red-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Open"
            value={isLoading ? '...' : stats.open}
            iconBg="bg-gradient-to-br from-blue-500 to-indigo-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
            label="In Progress"
            value={isLoading ? '...' : stats.inProgress}
            iconBg="bg-gradient-to-br from-yellow-500 to-amber-600"
          />
          <MetricCard
            icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label="Resolved"
            value={isLoading ? '...' : stats.resolved}
            iconBg="bg-gradient-to-br from-green-500 to-emerald-600"
          />
        </div>

        {/* Tabs */}
        <TabGroup
          tabs={tabs}
          activeTab={filterStatus}
          onTabChange={setFilterStatus}
          theme="orange"
          className="mb-6"
        />

        {/* Tickets */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader text="Loading tickets..." />
          </div>
        ) : filteredTickets.length === 0 ? (
          <EmptyState
            icon={<svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            title="No Tickets Found"
            description="You don't have any support tickets yet. Create a new ticket to get help."
            actionLabel="Create Ticket"
            onAction={() => setShowFeedbackModal(true)}
          />
        ) : (
          <div className="space-y-3">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center text-white font-bold">
                      {ticket.ticketNo.split('-')[1]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-gray-900">{ticket.ticketNo}</span>
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1">{ticket.subject}</h3>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          {ticket.issueType}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {formatDate(ticket.reportedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(ticket.status)}`}>
                      {ticket.status}
                    </span>
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Contact Support Card */}
        <div className="mt-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold mb-2">Need Immediate Help?</h3>
              <p className="text-blue-100">Contact our support team directly for urgent issues.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="tel:+9779802853939" className="px-4 py-2 bg-white/20 rounded-xl font-medium hover:bg-white/30 transition-all flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                +977-9802853939
              </a>
              <a href="mailto:hello@DineDex.com" className="px-4 py-2 bg-white/20 rounded-xl font-medium hover:bg-white/30 transition-all flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email Us
              </a>
            </div>
          </div>
        </div>

        {/* Give Feedback Modal */}
        {showFeedbackModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Create Support Ticket</h2>
                  <p className="text-sm text-gray-600">Describe your issue or feedback</p>
                </div>
                <button
                  onClick={() => setShowFeedbackModal(false)}
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <CustomSelect
                      label="Issue Type *"
                      value={issueType}
                      onChange={setIssueType}
                      placeholder="Select"
                      options={[
                        { value: 'Bug Report', label: 'Bug Report' },
                        { value: 'Feature Request', label: 'Feature Request' },
                        { value: 'Technical Support', label: 'Technical Support' },
                        { value: 'General Inquiry', label: 'General Inquiry' },
                        { value: 'Billing Issue', label: 'Billing Issue' }
                      ]}
                      fullWidth
                    />
                  </div>

                  <div>
                    <CustomSelect
                      label="Priority *"
                      value={priority}
                      onChange={(value) => setPriority(value as '' | 'Low' | 'Medium' | 'High' | 'Critical')}
                      placeholder="Select"
                      options={[
                        { value: 'Low', label: 'Low' },
                        { value: 'Medium', label: 'Medium' },
                        { value: 'High', label: 'High' },
                        { value: 'Critical', label: 'Critical' }
                      ]}
                      fullWidth
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary of your issue"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Please provide detailed information..."
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 resize-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Attachment (Optional)</label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-orange-400 transition-all cursor-pointer bg-gray-50 hover:bg-orange-50">
                    <input type="file" className="hidden" id="feedback-attachment" accept="image/*,.pdf,.doc,.docx" />
                    <label htmlFor="feedback-attachment" className="cursor-pointer flex items-center justify-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-gray-700">Upload screenshot or document</p>
                        <p className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-blue-800">
                    Our support team typically responds within 24-48 hours.
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-5 border-t border-gray-100 flex gap-3">
                <ActionButton variant="outline" size="lg" fullWidth onClick={() => setShowFeedbackModal(false)}>
                  Cancel
                </ActionButton>
                <ActionButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleSubmitFeedback}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
                </ActionButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SupportFeedback
