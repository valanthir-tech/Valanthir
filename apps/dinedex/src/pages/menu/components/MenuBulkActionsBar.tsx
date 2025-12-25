/**
 * Menu Bulk Actions Bar Component
 * Displays bulk selection info and action buttons
 */

import { ActionButton } from '@/components/ui'

interface MenuBulkActionsBarProps {
  selectedCount: number
  totalCount: number
  onSelectAll: () => void
  onCancel: () => void
  onActivate: () => void
  onDeactivate: () => void
  onDelete: () => void
  isSaving: boolean
}

export const MenuBulkActionsBar = ({
  selectedCount,
  totalCount,
  onSelectAll,
  onCancel,
  onActivate,
  onDeactivate,
  onDelete,
  isSaving,
}: MenuBulkActionsBarProps) => {
  return (
    <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={selectedCount === totalCount && totalCount > 0}
          onChange={onSelectAll}
          className="w-5 h-5 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
        />
        <span className="text-sm font-medium text-gray-700">
          {selectedCount > 0 
            ? `${selectedCount} item(s) selected`
            : 'Select items to perform bulk actions'}
        </span>
      </div>
      <div className="flex gap-2">
        {selectedCount > 0 && (
          <>
            <ActionButton
              variant="outline"
              size="sm"
              onClick={onActivate}
              disabled={isSaving}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            >
              Activate
            </ActionButton>
            <ActionButton
              variant="outline"
              size="sm"
              onClick={onDeactivate}
              disabled={isSaving}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            >
              Deactivate
            </ActionButton>
            <ActionButton
              variant="outline"
              size="sm"
              onClick={onDelete}
              disabled={isSaving}
              className="hover:!border-red-500 hover:!text-red-600"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              }
            >
              Delete
            </ActionButton>
          </>
        )}
        <button
          onClick={onCancel}
          className="text-sm text-gray-600 hover:text-gray-900 font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

export default MenuBulkActionsBar
