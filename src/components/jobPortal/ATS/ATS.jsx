import React, { useState, useEffect } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { useNotification } from '../../../contexts/NotificationContext'
import { useApi } from '../../../hooks/useApi'
import { jobsAPI } from '../../../services/api/jobs'
import {
  Search,
  Filter,
  Download,
  Mail,
  Phone,
  Video,
  MessageSquare,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
  User,
  FileText,
  TrendingUp,
  Users
} from 'lucide-react'
import Loader from '../../common/Loader/Loader'
import Modal from '../../common/Modal/Modal'

/**
 * Applicant Tracking System (ATS) Component
 * Provides recruiters with tools to manage job applications
 */
const ATS = () => {
  const { user } = useAuth()
  const { showNotification } = useNotification()

  // State management
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [filteredApplications, setFilteredApplications] = useState([])
  const [selectedJob, setSelectedJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [showApplicationModal, setShowApplicationModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  // API hooks
  const [fetchRecruiterJobsApi] = useApi(jobsAPI.getRecruiterJobs)
  const [fetchJobApplicantsApi] = useApi(jobsAPI.getJobApplicants)
  const [updateApplicationStatusApi] = useApi(jobsAPI.updateApplicationStatus)

  /**
   * Load recruiter jobs on component mount
   */
  useEffect(() => {
    loadRecruiterJobs()
  }, [])

  /**
   * Filter applications when criteria change
   */
  useEffect(() => {
    filterApplications()
  }, [applications, searchTerm, statusFilter])

  /**
   * Load recruiter's job postings
   */
  const loadRecruiterJobs = async () => {
    try {
      const jobsData = await fetchRecruiterJobsApi(null, {
        showError: true,
        errorMessage: 'Failed to load your job postings'
      })

      if (jobsData && jobsData.length > 0) {
        setJobs(jobsData)
        setSelectedJob(jobsData[0].id)
        await loadJobApplicants(jobsData[0].id)
      } else {
        setLoading(false)
      }
    } catch (error) {
      setLoading(false)
    }
  }

  /**
   * Load applicants for a specific job
   */
  const loadJobApplicants = async (jobId) => {
    try {
      const applicantsData = await fetchJobApplicantsApi(jobId, {
        showError: true,
        errorMessage: 'Failed to load applicants'
      })

      if (applicantsData) {
        setApplications(applicantsData)
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setLoading(false)
    }
  }

  /**
   * Filter applications based on search and status
   */
  const filterApplications = () => {
    let filtered = [...applications]

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(application =>
        application.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        application.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        application.user.skills?.some(skill =>
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(application => application.status === statusFilter)
    }

    setFilteredApplications(filtered)
  }

  /**
   * Handle job selection change
   */
  const handleJobChange = async (jobId) => {
    setSelectedJob(jobId)
    setLoading(true)
    await loadJobApplicants(jobId)
  }

  /**
   * Update application status
   */
  const handleStatusUpdate = async (applicationId, newStatus, notes = '') => {
    setActionLoading(true)

    try {
      const result = await updateApplicationStatusApi(
        { applicationId, status: newStatus, notes },
        {
          successMessage: `Application ${newStatus} successfully`,
          showError: true
        }
      )

      if (result) {
        // Update local state
        setApplications(prev => prev.map(app =>
          app.id === applicationId
            ? { ...app, status: newStatus, updatedAt: new Date().toISOString() }
            : app
        ))

        setShowApplicationModal(false)
        setSelectedApplication(null)
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setActionLoading(false)
    }
  }

  /**
   * Get status badge configuration
   */
  const getStatusConfig = (status) => {
    const configs = {
      applied: { color: 'blue', text: 'Applied', icon: Clock },
      reviewed: { color: 'yellow', text: 'Under Review', icon: Clock },
      shortlisted: { color: 'purple', text: 'Shortlisted', icon: CheckCircle },
      interview: { color: 'orange', text: 'Interview', icon: Video },
      accepted: { color: 'green', text: 'Accepted', icon: CheckCircle },
      rejected: { color: 'red', text: 'Rejected', icon: XCircle },
      withdrawn: { color: 'gray', text: 'Withdrawn', icon: XCircle }
    }

    return configs[status] || configs.applied
  }

  /**
   * Calculate application statistics
   */
  const calculateStats = () => {
    const stats = {
      total: applications.length,
      applied: applications.filter(app => app.status === 'applied').length,
      reviewed: applications.filter(app => app.status === 'reviewed').length,
      shortlisted: applications.filter(app => app.status === 'shortlisted').length,
      interview: applications.filter(app => app.status === 'interview').length,
      accepted: applications.filter(app => app.status === 'accepted').length,
      rejected: applications.filter(app => app.status === 'rejected').length
    }

    return stats
  }

  /**
   * Render statistics cards
   */
  const renderStats = () => {
    const stats = calculateStats()

    return (
      <div className="ats-stats">
        <div className="stat-card">
          <div className="stat-icon total">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Applications</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon applied">
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.applied}</div>
            <div className="stat-label">New Applications</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon shortlisted">
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.shortlisted}</div>
            <div className="stat-label">Shortlisted</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon interview">
            <Video size={24} />
          </div>
          <div className="stat-info">
            <div className="stat-number">{stats.interview}</div>
            <div className="stat-label">Interview</div>
          </div>
        </div>
      </div>
    )
  }

  /**
   * Render application row
   */
  const renderApplicationRow = (application) => {
    const statusConfig = getStatusConfig(application.status)
    const IconComponent = statusConfig.icon

    return (
      <div
        key={application.id}
        className="application-row"
        onClick={() => {
          setSelectedApplication(application)
          setShowApplicationModal(true)
        }}
      >
        <div className="applicant-info">
          <div className="applicant-avatar">
            {application.user.profilePicture ? (
              <img
                src={application.user.profilePicture}
                alt={application.user.name}
              />
            ) : (
              <div className="avatar-placeholder">
                <User size={20} />
              </div>
            )}
          </div>
          <div className="applicant-details">
            <h4>{application.user.name}</h4>
            <p>{application.user.email}</p>
            {application.user.skills && application.user.skills.length > 0 && (
              <div className="applicant-skills">
                {application.user.skills.slice(0, 3).map((skill, index) => (
                  <span key={index} className="skill-tag">
                    {skill}
                  </span>
                ))}
                {application.user.skills.length > 3 && (
                  <span className="skill-more">
                    +{application.user.skills.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="application-meta">
          <div className="compatibility-score">
            <TrendingUp size={16} />
            <span>{application.compatibilityScore}% Match</span>
          </div>
          <div className="application-date">
            Applied {new Date(application.appliedAt).toLocaleDateString()}
          </div>
        </div>

        <div className={`status-badge status-${statusConfig.color}`}>
          <IconComponent size={16} />
          <span>{statusConfig.text}</span>
        </div>

        <div className="application-actions">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setSelectedApplication(application)
              setShowApplicationModal(true)
            }}
            className="action-button"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </div>
    )
  }

  /**
   * Render application details modal
   */
  const renderApplicationModal = () => {
    if (!selectedApplication) return null

    const statusConfig = getStatusConfig(selectedApplication.status)

    return (
      <Modal
        isOpen={showApplicationModal}
        onClose={() => {
          setShowApplicationModal(false)
          setSelectedApplication(null)
        }}
        title="Application Details"
        size="lg"
      >
        <div className="application-details">
          {/* Applicant Header */}
          <div className="applicant-header">
            <div className="applicant-avatar large">
              {selectedApplication.user.profilePicture ? (
                <img
                  src={selectedApplication.user.profilePicture}
                  alt={selectedApplication.user.name}
                />
              ) : (
                <div className="avatar-placeholder">
                  <User size={32} />
                </div>
              )}
            </div>
            <div className="applicant-info">
              <h3>{selectedApplication.user.name}</h3>
              <p>{selectedApplication.user.uniqueCode}</p>
              <div className="contact-info">
                <div className="contact-item">
                  <Mail size={16} />
                  <span>{selectedApplication.user.email}</span>
                </div>
                {selectedApplication.user.phone && (
                  <div className="contact-item">
                    <Phone size={16} />
                    <span>{selectedApplication.user.phone}</span>
                  </div>
                )}
              </div>
            </div>
            <div className={`status-badge large status-${statusConfig.color}`}>
              {statusConfig.text}
            </div>
          </div>

          {/* Application Content */}
          <div className="application-content">
            {/* Cover Letter */}
            <div className="section">
              <h4>Cover Letter</h4>
              <div className="cover-letter">
                {selectedApplication.coverLetter}
              </div>
            </div>

            {/* Application Details */}
            <div className="section">
              <h4>Application Details</h4>
              <div className="details-grid">
                <div className="detail-item">
                  <strong>Expected CTC:</strong>
                  <span>₹{selectedApplication.expectedCTC?.toLocaleString()}/year</span>
                </div>
                <div className="detail-item">
                  <strong>Current CTC:</strong>
                  <span>₹{selectedApplication.currentCTC?.toLocaleString()}/year</span>
                </div>
                <div className="detail-item">
                  <strong>Notice Period:</strong>
                  <span>{selectedApplication.noticePeriod} days</span>
                </div>
                <div className="detail-item">
                  <strong>Applied On:</strong>
                  <span>{new Date(selectedApplication.appliedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* AI Compatibility */}
            <div className="section">
              <h4>AI Compatibility Analysis</h4>
              <div className="compatibility-analysis">
                <div className="score-circle">
                  {selectedApplication.compatibilityScore}%
                </div>
                <div className="score-breakdown">
                  <div className="breakdown-item">
                    <span>Skills Match</span>
                    <span>{selectedApplication.skillMatch}%</span>
                  </div>
                  <div className="breakdown-item">
                    <span>Experience Level</span>
                    <span>{selectedApplication.experienceMatch}%</span>
                  </div>
                  <div className="breakdown-item">
                    <span>Cultural Fit</span>
                    <span>{selectedApplication.culturalFit}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Documents */}
            <div className="section">
              <h4>Documents</h4>
              <div className="documents-list">
                <button className="document-button">
                  <FileText size={16} />
                  View Resume
                  <Download size={14} />
                </button>
                {selectedApplication.portfolio && (
                  <button className="document-button">
                    <FileText size={16} />
                    View Portfolio
                    <Download size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="application-actions-modal">
            <div className="status-actions">
              <button
                onClick={() => handleStatusUpdate(selectedApplication.id, 'shortlisted')}
                disabled={actionLoading}
                className="btn btn-outline"
              >
                Shortlist
              </button>
              <button
                onClick={() => handleStatusUpdate(selectedApplication.id, 'interview')}
                disabled={actionLoading}
                className="btn btn-outline"
              >
                Schedule Interview
              </button>
              <button
                onClick={() => handleStatusUpdate(selectedApplication.id, 'rejected')}
                disabled={actionLoading}
                className="btn btn-outline danger"
              >
                Reject
              </button>
            </div>
            <div className="communication-actions">
              <button className="btn btn-outline">
                <Mail size={16} />
                Send Email
              </button>
              <button className="btn btn-outline">
                <MessageSquare size={16} />
                Start Chat
              </button>
            </div>
          </div>
        </div>
      </Modal>
    )
  }

  if (loading) {
    return (
      <div className="ats-loading">
        <Loader size="lg" text="Loading applications..." />
      </div>
    )
  }

  return (
    <div className="ats-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <h1>Applicant Tracking System</h1>
          <p>Manage and track all your job applications in one place</p>
        </div>

        {/* Statistics */}
        {renderStats()}

        {/* Controls */}
        <div className="ats-controls">
          {/* Job Selector */}
          <div className="control-group">
            <label>Select Job</label>
            <select
              value={selectedJob || ''}
              onChange={(e) => handleJobChange(e.target.value)}
              className="job-selector"
            >
              {jobs.map(job => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.applicants || 0} applicants)
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="control-group">
            <label>Search Applicants</label>
            <div className="search-bar">
              <Search size={20} />
              <input
                type="text"
                placeholder="Search by name, email, or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="control-group">
            <label>Filter by Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="status-filter"
            >
              <option value="all">All Applications</option>
              <option value="applied">New Applications</option>
              <option value="reviewed">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interview">Interview</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Applications List */}
        <div className="applications-list">
          <div className="list-header">
            <h3>
              Applications ({filteredApplications.length})
              {selectedJob && jobs.find(j => j.id === selectedJob) && (
                <span className="job-title">
                  for {jobs.find(j => j.id === selectedJob).title}
                </span>
              )}
            </h3>
            <button className="btn btn-outline">
              <Download size={16} />
              Export CSV
            </button>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="no-applications">
              <Users size={48} />
              <h3>No Applications Found</h3>
              <p>
                {applications.length === 0
                  ? 'No applications received for this job yet.'
                  : 'No applications match your current filters.'
                }
              </p>
            </div>
          ) : (
            <div className="applications-grid">
              {filteredApplications.map(renderApplicationRow)}
            </div>
          )}
        </div>
      </div>

      {/* Application Details Modal */}
      {renderApplicationModal()}
    </div>
  )
}

export default ATS