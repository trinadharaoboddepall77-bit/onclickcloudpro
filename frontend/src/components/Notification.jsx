import './Notification.css'

function Notification({ title, message, type = 'success' }) {
  return (
    <div className={`notification show ${type}`}>
      <div className="notification-content">
        <div className="notification-title">{title}</div>
        <div className="notification-message">{message}</div>
      </div>
    </div>
  )
}

export default Notification
