import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { useNotification } from '../../../contexts/NotificationContext'
import { useApi } from '../../../hooks/useApi'
import { jobsAPI } from '../../../services/api/jobs'
import {
  Building,
  MapPin,
  Globe,
  Users,
  Briefcase,
  Calendar,
  Mail,
  Phone,
  ExternalLink,
  Award,
  Star,
  TrendingUp,
  FileText
} from 'lucide-react'
import Loader from '../../common/Loader/Loader'

/**
 * Recruiter Profile Component
 * Displays detailed recruiter/company profile with job history and company information
 */
const RecruiterProfile = () => {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const { showNotification } = useNotification()

  // State management
  const [recruiter, setRecruiter] = useState(null)
  const [jobs, setJobs] = useState([])
  const [activeTab, setActiveTab] = useState('about')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalHires: 0,
    responseRate: 0
  })

  // API hooks
  const [fetchRecruiterApi] = useApi(jobsAPI.getRecruiterProfile)
  const [fetchRecruiterJobsApi] = useApi(jobsAPI.getRecruiterJobs)

  /**
   * Fetch recruiter profile and jobs
   */
  useEffect(() => {
    loadRecruiterData()
  }, [id])

  /**
   * Load recruiter profile and associated jobs
   */
  const loadRecruiterData = async () => {
    try {
      const [recruiterData, jobsData] = await Promise.all([
        fetchRecruiterApi(id, {
          showError: true,
          errorMessage: 'Failed to load recruiter profile'
        }),
        fetchRecruiterJobsApi(id, {
          showError: false // Don't show error for jobs, as recruiter might not have any
        })
      ])

      if (recruiterData) {
        setRecruiter(recruiterData)
        calculateStats(recruiterData, jobsData || [])
      }

      if (jobsData) {
        setJobs(jobsData)
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setLoading(false)
    }
  }

  /**
   * Calculate recruiter statistics
   */
  const calculateStats = (recruiterData, jobsData) => {
    const totalJobs = jobsData.length
    const activeJobs = jobsData.filter(job => 
      new Date(job.applicationDeadline) > new Date()
    ).length
    const totalHires = recruiterData.totalHires || 0
    const responseRate = recruiterData.responseRate || 0

    setStats({
      totalJobs,
      activeJobs,
      totalHires,
      responseRate
    })
  }

  /**
   * Format company size for display
   */
  const formatCompanySize = (size) => {
    if (!size) return 'Not specified'
    
    const sizes = {
      '1-10': '1-10 employees',
      '11-50': '11-50 employees',
      '51-200': '51-200 employees',
      '201-500': '201-500 employees',
      '501-1000': '501-1000 employees',
      '1001-5000': '1001-5000 employees',
      '5001-10000': '5001-10,000 employees',
      '10001+': '10,000+ employees'
    }
    
    return sizes[size] || `${size} employees`
  }

  /**
   * Render company overview
   */
  const renderAboutTab = () => (
    <div className="about-content">
      {/* Company Description */}
      {recruiter.description && (
        <div className="description-section">
          <h3>About {recruiter.companyName}</h3>
          <div className="description-text">
            {recruiter.description.split('\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      )}

      {/* Company Details */}
      <div className="details-grid">
        {recruiter.industry && (
          <div className="detail-item">
            <strong>Industry</strong>
            <span>{recruiter.industry}</span>
          </div>
        )}
        
        {recruiter.companySize && (
          <div className="detail-item">
            <strong>Company Size</strong>
            <span>{formatCompanySize(recruiter.companySize)}</span>
          </div>
        )}
        
        {recruiter.founded && (
          <div className="detail-item">
            <strong>Founded</strong>
            <span>{recruiter.founded}</span>
          </div>
        )}
        
        {recruiter.specialties && recruiter.specialties.length > 0 && (
          <div className="detail-item">
            <strong>Specialties</strong>
            <div className="specialties-list">
              {recruiter.specialties.map((specialty, index) => (
                <span key={index} className="specialty-tag">
                  {specialty}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {recruiter.technologies && recruiter.technologies.length > 0 && (
          <div className="detail-item">
            <strong>Technologies</strong>
            <div className="technologies-list">
              {recruiter.technologies.map((tech, index) => (
                <span key={index} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Company Culture */}
      {recruiter.culture && (
        <div className="culture-section">
          <h3>Company Culture</h3>
          <div className="culture-grid">
            {recruiter.culture.map((aspect, index) => (
              <div key={index} className="culture-item">
                <Award size={20} />
                <div>
                  <strong>{aspect.title}</strong>
                  <p>{aspect.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  /**
   * Render active job listings
   */
  const renderJobsTab = () => (
    <div className="jobs-content">
      {jobs.length === 0 ? (
        <div className="no-jobs">
          <Briefcase size={48} />
          <h3>No Active Job Postings</h3>
          <p>This recruiter doesn't have any active job openings at the moment.</p>
        </div>
      ) : (
        <div className="jobs-list">
          {jobs.map(job => (
            <div key={job.id} className="job-item">
              <div className="job-header">
                <h4>{job.title}</h4>
                <span className="job-type">{job.jobType}</span>
              </div>
              
              <div className="job-details">
                <div className="detail">
                  <MapPin size={16} />
                  <span>{job.location}</span>
                </div>
                <div className="detail">
                  <Calendar size={16} />
                  <span>Apply by {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                </div>
                {job.applicants && (
                  <div className="detail">
                    <Users size={16} />
                    <span>{job.applicants} applicants</span>
                  </div>
                )}
              </div>

              <div className="job-actions">
                <Link 
                  to={`/jobs/${job.id}`}
                  className="btn btn-primary btn-small"
                >
                  View Details
                </Link>
                {!isAuthenticated && (
                  <span className="login-prompt">
                    Sign in to apply
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  /**
   * Render company stats and metrics
   */
  const renderStatsTab = () => (
    <div className="stats-content">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Briefcase size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.totalJobs}</div>
            <div className="stat-label">Total Jobs Posted</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.activeJobs}</div>
            <div className="stat-label">Active Jobs</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.totalHires}</div>
            <div className="stat-label">Successful Hires</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Mail size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.responseRate}%</div>
            <div className="stat-label">Response Rate</div>
          </div>
        </div>
      </div>

      {/* Hiring Timeline */}
      {recruiter.hiringTimeline && (
        <div className="timeline-section">
          <h3>Typical Hiring Process</h3>
          <div className="timeline">
            {recruiter.hiringTimeline.map((step, index) => (
              <div key={index} className="timeline-item">
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <strong>{step.stage}</strong>
                  <span>{step.duration}</span>
                  <p>{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )

  if (loading) {
    return (
      <div className="recruiter-profile-loading">
        <Loader size="lg" text="Loading recruiter profile..." />
      </div>
    )
  }

  if (!recruiter) {
    return (
      <div className="recruiter-not-found">
        <div className="not-found-content">
          <Building size={48} />
          <h2>Recruiter Not Found</h2>
          <p>The recruiter profile you're looking for doesn't exist.</p>
          <Link to="/jobs" className="btn btn-primary">
            Browse Jobs
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="recruiter-profile-page">
      <div className="container">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="company-hero">
            {recruiter.logo ? (
              <img 
                src={recruiter.logo} 
                alt={`${recruiter.companyName} logo`}
                className="company-logo"
              />
            ) : (
              <div className="company-logo-placeholder">
                <Building size={40} />
              </div>
            )}
            
            <div className="company-info">
              <h1>{recruiter.companyName}</h1>
              {recruiter.tagline && (
                <p className="company-tagline">{recruiter.tagline}</p>
              )}
              
              <div className="company-meta">
                {recruiter.location && (
                  <div className="meta-item">
                    <MapPin size={16} />
                    <span>{recruiter.location}</span>
                  </div>
                )}
                
                {recruiter.website && (
                  <div className="meta-item">
                    <Globe size={16} />
                    <a 
                      href={recruiter.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      Website
                      <ExternalLink size={14} />
                    </a>
                  </div>
                )}
                
                {recruiter.contactEmail && (
                  <div className="meta-item">
                    <Mail size={16} />
                    <span>{recruiter.contactEmail}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Verification Badge */}
            {recruiter.isVerified && (
              <div className="verification-badge">
                <Star size={16} />
                Verified Employer
              </div>
            )}
          </div>

          {/* Company Rating (if available) */}
          {recruiter.rating && (
            <div className="company-rating">
              <div className="rating-score">
                <span className="score">{recruiter.rating.score}</span>
                <span className="out-of">/5</span>
              </div>
              <div className="rating-info">
                <div className="stars">
                  {'★'.repeat(Math.floor(recruiter.rating.score))}
                  {'☆'.repeat(5 - Math.floor(recruiter.rating.score))}
                </div>
                <span className="review-count">
                  Based on {recruiter.rating.reviewCount} reviews
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="profile-tabs">
          <button
            className={`tab ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            <FileText size={18} />
            About
          </button>
          <button
            className={`tab ${activeTab === 'jobs' ? 'active' : ''}`}
            onClick={() => setActiveTab('jobs')}
          >
            <Briefcase size={18} />
            Jobs ({stats.activeJobs})
          </button>
          <button
            className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <TrendingUp size={18} />
            Stats
          </button>
        </nav>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'about' && renderAboutTab()}
          {activeTab === 'jobs' && renderJobsTab()}
          {activeTab === 'stats' && renderStatsTab()}
        </div>

        {/* Call to Action */}
        <div className="cta-section">
          <div className="cta-content">
            <h3>Interested in working at {recruiter.companyName}?</h3>
            <p>Browse their current openings or save them to your followed companies.</p>
            <div className="cta-actions">
              <Link to={`/jobs?company=${encodeURIComponent(recruiter.companyName)}`} 
                    className="btn btn-primary">
                View All Jobs
              </Link>
              {isAuthenticated && (
                <button className="btn btn-outline">
                  Follow Company
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RecruiterProfile