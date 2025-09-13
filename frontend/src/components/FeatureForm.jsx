import { useState } from 'react'

const FeatureForm = ({ onSubmit, onCancel, loading }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({ title, description })
    setTitle('')
    setDescription('')
  }

  return (
    <div className="feature-form">
      <h2 className="feature-form-title">Create New Feature</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Feature Title *</label>
          <input
            type="text"
            className="form-input"
            placeholder="Enter feature title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-input"
            placeholder="Describe your feature idea"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-buttons">
          <button 
            type="submit"
            className="btn"
            disabled={loading || !title.trim()}
          >
            {loading ? 'Creating...' : 'Create Feature'}
          </button>
          <button 
            type="button" 
            className="btn-cancel" 
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default FeatureForm