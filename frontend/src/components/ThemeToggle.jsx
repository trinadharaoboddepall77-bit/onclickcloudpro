import { useEffect } from 'react'
import './ThemeToggle.css'

function ThemeToggle() {
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme) {
      document.documentElement.setAttribute('data-color-scheme', savedTheme)
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      const theme = prefersDark ? 'dark' : 'light'
      document.documentElement.setAttribute('data-color-scheme', theme)
    }
  }, [])

  const toggleTheme = () => {
    const current = document.documentElement.getAttribute('data-color-scheme')
    const newTheme = current === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-color-scheme', newTheme)
    localStorage.setItem('theme', newTheme)
  }

  return (
    <button className="theme-toggle-btn" onClick={toggleTheme} aria-label="Toggle theme">
      <span className="theme-icon"></span>
    </button>
  )
}

export default ThemeToggle
