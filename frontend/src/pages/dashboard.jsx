import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Header'
import FeatureForm from '../components/FeatureForm'

const Dashboard = () => {
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    fetchFeatures()
    // console.log(user);
  }, [])

  const fetchFeatures = async () => {
    try {
      const response = await axios.get('/features')
      setFeatures(response.data.features)
    } catch (error) {
      setError('Failed to fetch features')
      console.error('Error fetching features:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateFeature = async (featureData) => {
    setCreateLoading(true)
    try {
      await axios.post('/features', featureData)
      setShowForm(false)
      fetchFeatures() // Refresh the list
      setError('') // Clear any previous errors
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create feature')
    } finally {
      setCreateLoading(false)
    }
  }

  const handleVote = async (featureId) => {
    try {
      await axios.post(`/features/${featureId}/vote`)
      fetchFeatures() // Refresh to get updated vote counts
      setError('') // Clear any previous errors
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to vote')
    }
  }

  const hasUserVoted = (feature) => {
    return feature.voters.includes(user?.id)
  }

  const dismissError = () => {
    setError('')
  }

  if (loading) {
    return (
      <div>
        <Header />
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading features...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Header />
      <main className="dashboard">
        {error && (
          <div className="error-message" style={{marginBottom: '2rem'}}>
            {error}
            <button 
              onClick={dismissError}
              style={{
                float: 'right', 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer',
                fontSize: '1.2rem',
                color: 'inherit'
              }}
            >
              ×
            </button>
          </div>
        )}

        <div className="dashboard-header">
          <h1 className="dashboard-title">Feature Requests</h1>
          <button 
            className="create-feature-btn"
            onClick={() => setShowForm(true)}
          >
            + Create Feature
          </button>
        </div>

        {showForm && (
          <FeatureForm
            onSubmit={handleCreateFeature}
            onCancel={() => setShowForm(false)}
            loading={createLoading}
          />
        )}

        <div className="features-list">
          {features.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <h3>No features yet</h3>
              <p>Be the first to suggest a feature!</p>
            </div>
          ) : (
            features.map((feature) => (
              <div key={feature.id} className="feature-card">
                <div className="vote-section">
                  <button disabled={String(user.userId) === String(feature.authorId)}
                  
                    className={`vote-btn ${hasUserVoted(feature) ? 'voted' : ''}`}
                    onClick={() => handleVote(feature.id)}
                    title={hasUserVoted(feature) ? 'Remove vote' : 'Upvote'}
                  >
                    
                    ↑
                  </button>
                  <span className="vote-count">{feature.votes}</span>
                </div>
                <div className="feature-content">
                  <h3 className="feature-title">{feature.title}</h3>
                  {feature.description && (
                    <p className="feature-description">{feature.description}</p>
                  )}
                  <div className="feature-meta">
                    <span>by {feature.authorUsername}</span>
                    <span>{new Date(feature.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}

export default Dashboard