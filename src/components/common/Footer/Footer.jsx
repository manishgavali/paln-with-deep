import React from 'react'
import { Link } from 'react-router-dom'

/**
 * Footer component with links and company information
 * Includes main navigation, legal links, and social media
 */
const Footer = () => {
  const currentYear = new Date().getFullYear()

  // Footer sections configuration
  const footerSections = [
    {
      title: 'Platform',
      links: [
        { path: '/jobs', label: 'Job Portal' },
        { path: '/learning', label: 'Learning Centre' },
        { path: '/publishing', label: 'Publishing House' },
        { path: '/news', label: 'Newsroom' },
        { path: '/forum', label: 'Discussion Forum' }
      ]
    },
    {
      title: 'Company',
      links: [
        { path: '/about', label: 'About Us' },
        { path: '/contact', label: 'Contact' },
        { path: '/careers', label: 'Careers' },
        { path: '/partners', label: 'Partners' }
      ]
    },
    {
      title: 'Support',
      links: [
        { path: '/help', label: 'Help Center' },
        { path: '/privacy', label: 'Privacy Policy' },
        { path: '/terms', label: 'Terms of Service' },
        { path: '/cookies', label: 'Cookie Policy' }
      ]
    }
  ]

  return (
    <footer className="footer">
      <div className="container">
        {/* Main Footer Content */}
        <div className="footer-content">
          {/* Brand Section */}
          <div className="footer-brand">
            <h3 className="brand-name">Planning Insights</h3>
            <p className="brand-description">
              Connecting professionals in the built environment through jobs, 
              learning, publishing, and community engagement.
            </p>
            <div className="social-links">
              {/* Social media links would go here */}
              <span className="social-text">Follow us on social media</span>
            </div>
          </div>

          {/* Navigation Links */}
          {footerSections.map((section) => (
            <div key={section.title} className="footer-section">
              <h4 className="section-title">{section.title}</h4>
              <ul className="footer-links">
                {section.links.map((link) => (
                  <li key={link.path} className="footer-link-item">
                    <Link to={link.path} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p className="copyright">
              &copy; {currentYear} Planning Insights. All rights reserved.
            </p>
            <div className="legal-links">
              <Link to="/privacy" className="legal-link">
                Privacy
              </Link>
              <Link to="/terms" className="legal-link">
                Terms
              </Link>
              <Link to="/cookies" className="legal-link">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer