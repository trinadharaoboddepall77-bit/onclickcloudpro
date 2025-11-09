import { useState } from 'react'
import './Auth.css'
import api from '../services/api'

function Auth({ onLogin, showNotification }) {
  const [authMode, setAuthMode] = useState('signin')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (authMode === 'signup') {
      if (formData.password !== formData.confirmPassword) {
        showNotification('Error', 'Passwords do not match', 'error')
        return
      }
      if (formData.name.trim() === '') {
        showNotification('Error', 'Please enter your name', 'error')
        return
      }
    }
    
    setLoading(true)
    
    try {
      let response
      
      if (authMode === 'signup') {
        response = await api.signup(formData.name, formData.email, formData.password)
      } else {
        response = await api.signin(formData.email, formData.password)
      }
      
      if (response.success) {
        api.setUserId(response.user.id)
        onLogin(response.user)
      }
    } catch (error) {
      showNotification('Error', error.message || 'Authentication failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title">📋 Cloud Clipboard</h1>
            <p className="auth-subtitle">Sync your clips across all devices</p>
          </div>

          <div className="auth-mode-toggle">
            <button 
              type="button" 
              className={`mode-btn ${authMode === 'signin' ? 'active' : ''}`}
              onClick={() => setAuthMode('signin')}
            >
              Sign In
            </button>
            <button 
              type="button" 
              className={`mode-btn ${authMode === 'signup' ? 'active' : ''}`}
              onClick={() => setAuthMode('signup')}
            >
              Create Account
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            {authMode === 'signup' && (
              <div className="form-group">
                <label htmlFor="name" className="form-label">Full Name</label>
                <input 
                  type="text" 
                  id="name" 
                  name="name"
                  className="form-input" 
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required={authMode === 'signup'}
                />
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input 
                type="email" 
                id="email" 
                name="email"
                className="form-input" 
                placeholder="Enter your email" 
                value={formData.email}
                onChange={handleChange}
                required 
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input 
                type="password" 
                id="password" 
                name="password"
                className="form-input" 
                placeholder="Enter your password" 
                value={formData.password}
                onChange={handleChange}
                required 
              />
            </div>
            
            {authMode === 'signup' && (
              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                <input 
                  type="password" 
                  id="confirmPassword" 
                  name="confirmPassword"
                  className="form-input" 
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required={authMode === 'signup'}
                />
              </div>
            )}
            
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Processing...' : (authMode === 'signin' ? 'Sign In' : 'Create Account')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Auth
