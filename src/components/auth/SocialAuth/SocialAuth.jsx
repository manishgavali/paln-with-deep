import React from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { useNotification } from '../../../contexts/NotificationContext'
import { Mail, Chrome } from 'lucide-react'
import './SocialAuth.css'

/**
 * Social Authentication Component
 * Handles Google, Outlook, and SSO authentication
 * Supports institutional email domain verification
 */
const SocialAuth = () => {
  const { socialLogin } = useAuth()
  const { showNotification } = useNotification()

  /**
   * List of supported social authentication providers
   */
  const socialProviders = [
    {
      id: 'google',
      name: 'Google',
      icon: Chrome,
      color: '#DB4437',
      bgColor: 'rgba(219, 68, 55, 0.1)'
    },
    {
      id: 'outlook',
      name: 'Outlook',
      icon: Mail,
      color: '#0078D4',
      bgColor: 'rgba(0, 120, 212, 0.1)'
    }
  ]

  /**
   * Handle social authentication by starting OAuth redirect
   * If backend supports direct token exchange it will redirect back to
   * the frontend callback with a token.
   */
  const handleSocialAuth = async (provider) => {
    try {
      showNotification(`Redirecting to ${provider} authentication...`, 'info')
      await socialLogin(provider)
      // socialLogin will redirect the browser — nothing else to do here
    } catch (error) {
      showNotification(`Failed to start ${provider} authentication`, 'error')
    }
  }

  /**
   * Check if email is from institutional domain (.edu, company domains)
   * @param {string} email - Email address to check
   * @returns {boolean} True if institutional email
   */
  const isInstitutionalEmail = (email) => {
    const institutionalDomains = ['.edu', '.ac.', '.gov.']
    const domain = email.split('@')[1]?.toLowerCase() || ''
    
    return institutionalDomains.some(instDomain => 
      domain.includes(instDomain)
    )
  }

  /**
   * Get domain from email for SSO detection
   * @param {string} email - Email address
   * @returns {string} Domain part of email
   */
  const getEmailDomain = (email) => {
    return email.split('@')[1] || ''
  }

  return (
    <div className="social-auth">
      <div className="social-buttons">
        {socialProviders.map((provider) => {
          const IconComponent = provider.icon
          
          return (
            <button
              key={provider.id}
              type="button"
              className="social-button"
              onClick={() => handleSocialAuth(provider.id)}
              style={{
                '--social-color': provider.color,
                '--social-bg-color': provider.bgColor
              }}
            >
              <IconComponent size={20} />
              <span>Continue with {provider.name}</span>
            </button>
          )
        })}
      </div>

      {/* SSO Information */}
      <div className="sso-info">
        <p className="sso-text">
          <strong>SSO Users:</strong> Use your institutional email (.edu, company domain) 
          for Single Sign-On access
        </p>
      </div>
    </div>
  )
}

export default SocialAuth