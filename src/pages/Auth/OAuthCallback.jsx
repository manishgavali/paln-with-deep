import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../contexts/NotificationContext'

// Parses query params from location.search
const useQuery = (search) => Object.fromEntries(new URLSearchParams(search))

const OAuthCallback = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { socialLogin } = useAuth()
  const { showNotification } = useNotification()

  useEffect(() => {
    const params = useQuery(location.search)
    const { provider, token, success } = params

    // If provider+token present, finalize social login
    if (provider && token) {
      ;(async () => {
        const res = await socialLogin(provider, token)
        if (res.success) {
          showNotification('Logged in successfully', 'success')
          navigate('/')
        } else {
          showNotification(res.error || 'Social login failed', 'error')
          navigate('/login')
        }
      })()
    } else if (success === 'false') {
      showNotification('Social login was cancelled', 'info')
      navigate('/login')
    } else {
      // No token — fall back
      showNotification('Invalid social login callback', 'error')
      navigate('/login')
    }
  }, [location.search])

  return (
    <div style={{padding:40, textAlign:'center'}}>
      <h2>Processing social login...</h2>
      <p>Please wait while we sign you in.</p>
    </div>
  )
}

export default OAuthCallback
