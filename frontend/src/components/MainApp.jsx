import { useState, useEffect } from 'react'
import './MainApp.css'
import api from '../services/api'

function MainApp({ user, onLogout, showNotification }) {
  const [clips, setClips] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  
  // Modal states
  const [showClipModal, setShowClipModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showAccessModal, setShowAccessModal] = useState(false)
  const [showClipDetailsModal, setShowClipDetailsModal] = useState(false)
  
  // Form states
  const [editingClipId, setEditingClipId] = useState(null)
  const [currentClipType, setCurrentClipType] = useState('text')
  const [clipContent, setClipContent] = useState('')
  const [clipCategory, setClipCategory] = useState('Personal')
  const [imagePreview, setImagePreview] = useState('')
  
  // Share states
  const [currentShareClipId, setCurrentShareClipId] = useState(null)
  const [shareExpiration, setShareExpiration] = useState('1440')
  const [shareCode, setShareCode] = useState('')
  const [shareCodeInput, setShareCodeInput] = useState('')
  
  // Shared clips storage
  const [sharedClips, setSharedClips] = useState(new Map())
  const [accessedClip, setAccessedClip] = useState(null)

  // Load clips from database
  useEffect(() => {
    loadClips()
  }, [])

  const loadClips = async () => {
    try {
      setLoading(true)
      api.setUserId(user.id)
      const response = await api.getClips()
      setClips(response.clips.map(clip => ({
        ...clip,
        id: clip._id
      })))
    } catch (error) {
      showNotification('Error', 'Failed to load clips', 'error')
    } finally {
      setLoading(false)
    }
  }

  const filteredClips = clips.filter(clip => {
    const matchesSearch = clip.content.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || clip.category === categoryFilter
    const matchesType = typeFilter === 'all' || clip.type === typeFilter
    return matchesSearch && matchesCategory && matchesType
  })

  const copyToClipboard = (content) => {
    navigator.clipboard.writeText(content).then(() => {
      showNotification('Copied!', 'Content copied to clipboard', 'success')
    }).catch(() => {
      showNotification('Error', 'Failed to copy', 'error')
    })
  }

  const deleteClip = async (id) => {
    if (confirm('Are you sure you want to delete this clip?')) {
      try {
        await api.deleteClip(id)
        setClips(clips.filter(c => c.id !== id))
        showNotification('Deleted!', 'Clip deleted successfully', 'success')
      } catch (error) {
        showNotification('Error', 'Failed to delete clip', 'error')
      }
    }
  }
  
  const toggleFavorite = async (id) => {
    try {
      const clip = clips.find(c => c.id === id)
      await api.updateClip(id, { favorite: !clip.favorite })
      setClips(clips.map(c => c.id === id ? { ...c, favorite: !c.favorite } : c))
    } catch (error) {
      showNotification('Error', 'Failed to update clip', 'error')
    }
  }
  
  const openAddClipModal = () => {
    setEditingClipId(null)
    setCurrentClipType('text')
    setClipContent('')
    setClipCategory('Personal')
    setImagePreview('')
    setShowClipModal(true)
  }
  
  const openEditClipModal = (clip) => {
    setEditingClipId(clip.id)
    setCurrentClipType(clip.type)
    setClipContent(clip.content)
    setClipCategory(clip.category)
    if (clip.type === 'image') {
      setImagePreview(clip.content)
    }
    setShowClipModal(true)
  }
  
  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setImagePreview(event.target.result)
        setClipContent(event.target.result)
      }
      reader.readAsDataURL(file)
    }
  }
  
  const handleSaveClip = async (e) => {
    e.preventDefault()
    
    if (currentClipType === 'image' && !imagePreview) {
      showNotification('Error', 'Please upload an image', 'error')
      return
    }
    
    if (currentClipType !== 'image' && !clipContent.trim()) {
      showNotification('Error', 'Please enter content', 'error')
      return
    }
    
    try {
      if (editingClipId) {
        // Edit existing clip
        await api.updateClip(editingClipId, {
          type: currentClipType,
          content: clipContent,
          category: clipCategory
        })
        setClips(clips.map(c => 
          c.id === editingClipId 
            ? { ...c, type: currentClipType, content: clipContent, category: clipCategory }
            : c
        ))
        showNotification('Updated!', 'Clip updated successfully', 'success')
      } else {
        // Add new clip
        const response = await api.createClip({
          type: currentClipType,
          content: clipContent,
          category: clipCategory
        })
        const newClip = {
          ...response.clip,
          id: response.clip._id
        }
        setClips([newClip, ...clips])
        showNotification('Success!', 'Clip added successfully', 'success')
      }
      
      setShowClipModal(false)
    } catch (error) {
      showNotification('Error', error.message || 'Failed to save clip', 'error')
    }
  }
  
  const openShareModal = (clipId) => {
    setCurrentShareClipId(clipId)
    setShareCode('')
    setShareExpiration('1440')
    setShowShareModal(true)
  }
  
  const generateShareCode = async () => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 6; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length))
    }
    
    const clip = clips.find(c => c.id === currentShareClipId)
    if (clip) {
      try {
        const expiresAt = shareExpiration === '0' ? null : new Date(Date.now() + parseInt(shareExpiration) * 60000).toISOString()
        
        await api.createShareCode({
          clipId: clip.id,
          content: clip.content,
          type: clip.type,
          category: clip.category,
          shareCode: code,
          sharedBy: user.name,
          expiresAt
        })
        
        const newSharedClips = new Map(sharedClips)
        newSharedClips.set(code, {
          ...clip,
          shareCode: code,
          sharedBy: user.name,
          expiresAt
        })
        setSharedClips(newSharedClips)
        setShareCode(code)
        showNotification('Success!', 'Share code generated!', 'success')
      } catch (error) {
        showNotification('Error', 'Failed to generate share code', 'error')
      }
    }
  }
  
  const handleAccessShared = async () => {
    const code = shareCodeInput.toUpperCase().trim()
    if (code.length !== 6) {
      showNotification('Error', 'Please enter a valid 6-character code', 'error')
      return
    }
    
    try {
      const response = await api.accessSharedClip(code)
      
      if (response.success) {
        setAccessedClip(response.clip)
        setShowAccessModal(false)
        setShowClipDetailsModal(true)
        showNotification('Success!', 'Clip accessed successfully!', 'success')
      }
    } catch (error) {
      showNotification('Error', error.message || 'Failed to access clip', 'error')
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">📋 Cloud Clipboard</h1>
        <div className="app-user">
          <button className="btn-secondary" onClick={() => setShowAccessModal(true)}>🔗 Access Shared Clip</button>
          <span className="user-name">{user.name}</span>
          <button className="btn-secondary" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="app-content">
        <div className="controls">
          <input 
            type="text" 
            className="search-box" 
            placeholder="Search clips..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select 
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="Personal">Personal</option>
            <option value="Work">Work</option>
            <option value="Development">Development</option>
            <option value="Research">Research</option>
            <option value="Links">Links</option>
            <option value="Code">Code</option>
            <option value="Notes">Notes</option>
          </select>
          <select 
            className="filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="text">Text</option>
            <option value="url">URL</option>
            <option value="code">Code</option>
            <option value="image">Image</option>
          </select>
          <button className="btn-add" onClick={openAddClipModal}>+ Add Clip</button>
        </div>

        <div className="clips-grid">
          {filteredClips.map(clip => (
            <div key={clip.id} className="clip-card">
              <div className="clip-header">
                <span className={`clip-type ${clip.type}`}>{clip.type}</span>
                <div className="clip-actions">
                  <button 
                    className={`icon-btn ${clip.favorite ? 'active' : ''}`} 
                    onClick={() => toggleFavorite(clip.id)}
                  >⭐</button>
                  <button className="icon-btn" onClick={() => openShareModal(clip.id)}>🔗</button>
                  <button className="icon-btn" onClick={() => copyToClipboard(clip.content)}>📋</button>
                  <button className="icon-btn" onClick={() => openEditClipModal(clip)}>✏️</button>
                  <button className="icon-btn" onClick={() => deleteClip(clip.id)}>🗑️</button>
                </div>
              </div>
              <div className="clip-content">
                {clip.type === 'image' ? (
                  <img src={clip.content} alt="Clip" className="clip-image" />
                ) : clip.type === 'code' ? (
                  <pre className="clip-code">{clip.content}</pre>
                ) : clip.type === 'url' ? (
                  <a href={clip.content} target="_blank" rel="noopener noreferrer" className="clip-url">{clip.content}</a>
                ) : (
                  <p className="clip-text">{clip.content}</p>
                )}
              </div>
              <div className="clip-footer">
                <span className="clip-category">{clip.category}</span>
                <span>{new Date(clip.timestamp).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>

        {filteredClips.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <div className="empty-state-text">No clips found</div>
            <p>Create your first clip to get started!</p>
          </div>
        )}
      </main>
      
      {/* Add/Edit Clip Modal */}
      {showClipModal && (
        <div className="modal" onClick={(e) => e.target.className === 'modal' && setShowClipModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{editingClipId ? 'Edit Clip' : 'Add New Clip'}</h2>
              <button className="modal-close" onClick={() => setShowClipModal(false)}>×</button>
            </div>
            
            <div className="clip-type-grid">
              <button 
                type="button" 
                className={`type-btn ${currentClipType === 'text' ? 'active' : ''}`}
                onClick={() => setCurrentClipType('text')}
              >📝 Text</button>
              <button 
                type="button" 
                className={`type-btn ${currentClipType === 'url' ? 'active' : ''}`}
                onClick={() => setCurrentClipType('url')}
              >🔗 URL</button>
              <button 
                type="button" 
                className={`type-btn ${currentClipType === 'code' ? 'active' : ''}`}
                onClick={() => setCurrentClipType('code')}
              >💻 Code</button>
              <button 
                type="button" 
                className={`type-btn ${currentClipType === 'image' ? 'active' : ''}`}
                onClick={() => setCurrentClipType('image')}
              >🖼️ Image</button>
            </div>
            
            <form onSubmit={handleSaveClip}>
              {currentClipType === 'image' ? (
                <div className="form-group">
                  <label className="form-label">Upload Image</label>
                  <input 
                    type="file" 
                    className="form-input" 
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  {imagePreview && (
                    <img src={imagePreview} className="clip-image" alt="Preview" style={{marginTop: '12px'}} />
                  )}
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Content</label>
                  <textarea 
                    className="form-input" 
                    rows="4" 
                    value={clipContent}
                    onChange={(e) => setClipContent(e.target.value)}
                    required
                  />
                </div>
              )}
              
              <div className="form-group">
                <label className="form-label">Category</label>
                <select 
                  className="form-input"
                  value={clipCategory}
                  onChange={(e) => setClipCategory(e.target.value)}
                >
                  <option value="Personal">Personal</option>
                  <option value="Work">Work</option>
                  <option value="Development">Development</option>
                  <option value="Research">Research</option>
                  <option value="Links">Links</option>
                  <option value="Code">Code</option>
                  <option value="Notes">Notes</option>
                </select>
              </div>
              
              <button type="submit" className="btn btn-primary">Save Clip</button>
            </form>
          </div>
        </div>
      )}
      
      {/* Share Modal */}
      {showShareModal && (
        <div className="modal" onClick={(e) => e.target.className === 'modal' && setShowShareModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Share Clip</h2>
              <button className="modal-close" onClick={() => setShowShareModal(false)}>×</button>
            </div>
            
            <div className="form-group">
              <label className="form-label">Expiration Time</label>
              <select 
                className="form-input"
                value={shareExpiration}
                onChange={(e) => setShareExpiration(e.target.value)}
              >
                <option value="15">15 Minutes</option>
                <option value="60">1 Hour</option>
                <option value="1440">1 Day</option>
                <option value="10080">1 Week</option>
                <option value="43200">1 Month</option>
                <option value="0">Never Expires</option>
              </select>
              <small className="form-text">Choose how long this clip will be accessible</small>
            </div>
            
            <button className="btn btn-primary" onClick={generateShareCode} style={{marginBottom: '16px'}}>Generate Share Code</button>
            
            {shareCode && (
              <div id="shareCodeSection">
                <div className="form-group">
                  <label className="form-label">Share Code</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={shareCode}
                    readOnly
                    style={{fontSize: '24px', fontWeight: 'bold', textAlign: 'center', letterSpacing: '4px'}}
                  />
                </div>
                <div id="shareExpirationInfo">
                  {shareExpiration === '0' ? (
                    <p>This code never expires</p>
                  ) : (
                    <p>This code expires in {shareExpiration < 60 ? shareExpiration + ' minutes' : shareExpiration < 1440 ? (shareExpiration / 60) + ' hours' : (shareExpiration / 1440) + ' days'}</p>
                  )}
                </div>
                <button className="btn btn-primary" onClick={() => copyToClipboard(shareCode)} style={{marginTop: '12px'}}>Copy Share Code</button>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Access Shared Clip Modal */}
      {showAccessModal && (
        <div className="modal" onClick={(e) => e.target.className === 'modal' && setShowAccessModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Access Shared Clip</h2>
              <button className="modal-close" onClick={() => setShowAccessModal(false)}>×</button>
            </div>
            
            <div className="form-group">
              <label className="form-label">Enter Share Code</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Enter 6-character code"
                maxLength="6"
                value={shareCodeInput}
                onChange={(e) => setShareCodeInput(e.target.value.toUpperCase())}
                style={{fontSize: '18px', textTransform: 'uppercase', letterSpacing: '2px', textAlign: 'center'}}
              />
              <small className="form-text">Enter the share code provided to you</small>
            </div>
            
            <button className="btn btn-primary" onClick={handleAccessShared}>Access Clip</button>
          </div>
        </div>
      )}
      
      {/* Clip Details Modal */}
      {showClipDetailsModal && accessedClip && (
        <div className="modal" onClick={(e) => e.target.className === 'modal' && setShowClipDetailsModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Shared Clip</h2>
              <button className="modal-close" onClick={() => setShowClipDetailsModal(false)}>×</button>
            </div>
            
            <div className="clip-details-info">
              <div><strong>Type:</strong> {accessedClip.type.toUpperCase()}</div>
              <div><strong>Shared by:</strong> {accessedClip.sharedBy}</div>
              <div>
                <strong>Expires:</strong> {accessedClip.expiresAt ? (
                  (() => {
                    const timeRemaining = new Date(accessedClip.expiresAt) - new Date()
                    const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60))
                    const minutesRemaining = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60))
                    return `${hoursRemaining}h ${minutesRemaining}m`
                  })()
                ) : 'Never'}
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Content</label>
              <div style={{background: 'var(--color-secondary)', padding: '16px', borderRadius: 'var(--radius-base)', maxHeight: '400px', overflowY: 'auto'}}>
                {accessedClip.type === 'image' ? (
                  <img src={accessedClip.content} alt="Shared" style={{maxWidth: '100%', borderRadius: 'var(--radius-base)'}} />
                ) : (
                  <pre style={{margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word'}}>{accessedClip.content}</pre>
                )}
              </div>
            </div>
            
            <button className="btn btn-primary" onClick={() => copyToClipboard(accessedClip.content)}>Copy to Clipboard</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default MainApp
