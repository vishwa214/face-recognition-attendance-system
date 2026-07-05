import { useState } from 'react'
import ConfirmModal from './ConfirmModal'

export default function BulkActions({ selectedItems, onBulkAction, actions = [] }) {
  const [confirmModal, setConfirmModal] = useState(null)

  const handleBulkAction = (action) => {
    if (action.requiresConfirmation) {
      setConfirmModal({
        title: action.confirmTitle || `Confirm ${action.label}`,
        message: action.confirmMessage || `Are you sure you want to ${action.label.toLowerCase()} ${selectedItems.length} items?`,
        onConfirm: () => {
          onBulkAction(action.key, selectedItems)
          setConfirmModal(null)
        },
        onCancel: () => setConfirmModal(null),
        isDangerous: action.isDangerous
      })
    } else {
      onBulkAction(action.key, selectedItems)
    }
  }

  if (selectedItems.length === 0) return null

  return (
    <>
      <div className="bulk-actions">
        <span className="selected-count">
          {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
        </span>
        <div className="bulk-buttons">
          {actions.map(action => (
            <button
              key={action.key}
              className={`btn ${action.variant || 'btn-secondary'} btn-small`}
              onClick={() => handleBulkAction(action)}
            >
              {action.icon && <span>{action.icon}</span>}
              {action.label}
            </button>
          ))}
        </div>
      </div>
      <ConfirmModal {...confirmModal} />
    </>
  )
}
