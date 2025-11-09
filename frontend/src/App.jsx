import { useState, useEffect } from 'react'
import Auth from './components/Auth'
import MainApp from './components/MainApp'
import ThemeToggle from './components/ThemeToggle'
import Notification from './components/Notification'

function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [notification, setNotification] = useState(null)

  const showNotification = (title, message, type = 'success') => {
    setNotification({ title, message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleLogin = (user) => {
    setCurrentUser(user)
    showNotification('Welcome!', `Logged in as ${user.name}`, 'success')
  }

  const handleLogout = () => {
    setCurrentUser(null)
    showNotification('Goodbye!', 'Logged out successfully', 'success')
  }

  return (
    <>
      <ThemeToggle />
      {!currentUser ? (
        <Auth onLogin={handleLogin} showNotification={showNotification} />
      ) : (
        <MainApp 
          user={currentUser} 
          onLogout={handleLogout} 
          showNotification={showNotification} 
        />
      )}
      {notification && (
        <Notification 
          title={notification.title}
          message={notification.message}
          type={notification.type}
        />
      )}
    </>
  )
}

export default App
