import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../contexts/NotificationContext'
import { useApi } from '../../hooks/useApi'
import { jobsAPI } from '../../services/api/jobs'
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Building, 
  DollarSign,
  Users,
  Bookmark,
  Share2,
  Eye
} from 'lucide-react'
import Loader from '../../components/common/Loader/Loader'

/**
 * Job Portal Main Page
 * Displays job listings with search, filter, and sorting capabilities
 * Handles both logged-in and non-logged-in user views
 */
const Jobs = () => {
  const { isAuthenticated, user } = useAuth()
  const { showNotification } = useNotification()
  
  // State management
  const [jobs, setJobs] = useState([])
  const [filteredJobs, setFilteredJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    location: '',
    jobType: '',
    experience: '',
    salaryRange: '',
    company: ''
  })
  const [sortBy, setSortBy] = useState('newest')
  const [showFilters, setShowFilters] = useState(false)

  // API hooks
  const [fetchJobsApi, fetchLoading] = useApi(jobsAPI.getJobs)

  /**
   * Fetch jobs on component mount
   */
  useEffect(() => {
    loadJobs()
  }, [])

  /**
   * Filter jobs when search term, filters, or sort change
   */
  useEffect(() => {
    filterAndSortJobs()
  }, [jobs, searchTerm, filters, sortBy])

  /**
   * Load jobs from API
   */
  const loadJobs = async () => {
    try {
      const jobsData = await fetchJobsApi(null, {
        showError: true,
        errorMessage: 'Failed to load jobs'
      })
      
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
   * Filter and sort jobs based on current criteria
   */
  const filterAndSortJobs = () => {
    let filtered = [...jobs]

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.skills?.some(skill => 
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Apply location filter
    if (filters.location) {
      filtered = filtered.filter(job =>
        job.location.toLowerCase().includes(filters.location.toLowerCase())
      )
    }

    // Apply job type filter
    if (filters.jobType) {
      filtered = filtered.filter(job => job.jobType === filters.jobType)
    }

    // Apply experience filter
    if (filters.experience) {
      filtered = filtered.filter(job => {
        const jobExp = parseInt(job.experienceRequired)
        const filterExp = parseInt(filters.experience)
        return jobExp <= filterExp
      })
    }

    // Apply salary range filter
    if (filters.salaryRange) {
      filtered = filtered.filter(job => {
        const [min, max] = filters.salaryRange.split('-').map(Number)
        return job.salaryRange >= min && job.salaryRange <= max
      })
    }

    // Apply company filter
    if (filters.company) {
      filtered = filtered.filter(job =>
        job.company.toLowerCase().includes(filters.company.toLowerCase())
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt)
        case 'deadline':
          return new Date(a.applicationDeadline) - new Date(b.applicationDeadline)
        case 'salary-high':
          return b.salaryRange - a.salaryRange
        case 'salary-low':
          return a.salaryRange - b.salaryRange
        case 'company':
          return a.company.localeCompare(b.company)
        default:
          return 0
      }
    })

    setFilteredJobs(filtered)
  }

  /**
   * Handle search input change
   */
  const handleSearchChange = (value) => {
    setSearchTerm(value)
  }

  /**
   * Handle filter changes
   */
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }))
  }

  /**
   * Clear all filters
   */
  const clearFilters = () => {
    setFilters({
      location: '',
      jobType: '',
      experience: '',
      salaryRange: '',
      company: ''
    })
    setSearchTerm('')
  }

  /**
   * Get unique values for filter options
   */
  const getFilterOptions = () => {
    const locations = [...new Set(jobs.map(job => job.location))].sort()
    const companies = [...new Set(jobs.map(job => job.company))].sort()
    const jobTypes = [...new Set(jobs.map(job => job.jobType))].sort()

    return {
      locations,
      companies,
      jobTypes,
      experienceLevels: ['0-2', '2-5', '5-10', '10+'],
      salaryRanges: [
        '0-500000',
        '500000-1000000', 
        '1000000-2000000',
        '2000000-5000000',
        '5000000+'
      ]
    }
  }

  /**
   * Format salary for display
   */
  const formatSalary = (salary) => {
    if (salary >= 100000) {
      return `₹${(salary / 100000).toFixed(1)}L`
    }
    return `₹${(salary / 1000).toFixed(0)}K`
  }

  /**
   * Check if job application deadline is approaching
   */
  const isDeadlineApproaching = (deadline) => {
    const deadlineDate = new Date(deadline)
    const today = new Date()
    const diffTime = deadlineDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays <= 3 && diffDays >= 0
  }

  /**
   * Check if job application deadline has passed
   */
  const isDeadlinePassed = (deadline) => {
    return new Date(deadline) < new Date()
  }

  /**
   * Render job card component
   */
  const renderJobCard = (job) => (
    <div key={job.id} className="job-card">
      {/* Job Header */}
      <div className="job-card-header">
        <div className="job-title-section">
          <h3 className="job-title">{job.title}</h3>
          {isDeadlineApproaching(job.applicationDeadline) && (
            <span className="urgency-badge">Closing Soon</span>
          )}
          {isDeadlinePassed(job.applicationDeadline) && (
            <span className="expired-badge">Expired</span>
          )}
        </div>
        
        <div className="job-actions">
          <button className="icon-button" title="Save job">
            <Bookmark size={16} />
          </button>
          <button className="icon-button" title="Share job">
            <Share2 size={16} />
          </button>
        </div>
      </div>

      {/* Company Info */}
      <div className="company-info">
        <Building size={16} />
        <span className="company-name">{job.company}</span>
      </div>

      {/* Job Details */}
      <div className="job-details">
        <div className="detail-item">
          <MapPin size={16} />
          <span>{job.location}</span>
        </div>
        
        <div className="detail-item">
          <Clock size={16} />
          <span>{job.jobType}</span>
        </div>
        
        <div className="detail-item">
          <DollarSign size={16} />
          <span>{formatSalary(job.salaryRange)}/year</span>
        </div>
        
        {job.applicants && (
          <div className="detail-item">
            <Users size={16} />
            <span>{job.applicants} applicants</span>
          </div>
        )}
      </div>

      {/* Job Description Preview */}
      <div className="job-description">
        {isAuthenticated ? (
          <p>{job.description.substring(0, 150)}...</p>
        ) : (
          <div className="blurred-content">
            <p>{job.description.substring(0, 150)}...</p>
            <div className="blur-overlay">
              <div className="login-prompt">
                <Eye size={24} />
                <p>Sign in to view full job details</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Required Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 4).map((skill, index) => (
            <span key={index} className="skill-tag">
              {skill}
            </span>
          ))}
          {job.skills.length > 4 && (
            <span className="skill-more">+{job.skills.length - 4} more</span>
          )}
        </div>
      )}

      {/* Job Footer */}
      <div className="job-card-footer">
        <div className="deadline-info">
          <Clock size={14} />
          <span>
            Apply before {new Date(job.applicationDeadline).toLocaleDateString()}
          </span>
        </div>
        
        <div className="job-actions">
          {isAuthenticated ? (
            <button className="btn btn-primary btn-small">
              Apply Now
            </button>
          ) : (
            <button 
              className="btn btn-outline btn-small"
              onClick={() => showNotification('Please sign in to apply for jobs', 'info')}
            >
              Sign In to Apply
            </button>
          )}
          
          <button className="btn btn-outline btn-small">
            View Details
          </button>
        </div>
      </div>

      {/* AI Compatibility Score (for logged-in users) */}
      {isAuthenticated && job.compatibilityScore && (
        <div className="compatibility-badge">
          <div className="score-circle">
            {job.compatibilityScore}%
          </div>
          <span>Match Score</span>
        </div>
      )}
    </div>
  )

  /**
   * Render search and filter section
   */
  const renderSearchAndFilters = () => {
    const filterOptions = getFilterOptions()

    return (
      <div className="jobs-header">
        {/* Search Bar */}
        <div className="search-section">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search jobs by title, company, or skills..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="search-input"
            />
          </div>
          
          <button
            className={`filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            Filters
            {Object.values(filters).some(Boolean) && (
              <span className="filter-count">
                {Object.values(filters).filter(Boolean).length}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="newest">Newest First</option>
            <option value="deadline">Application Deadline</option>
            <option value="salary-high">Salary: High to Low</option>
            <option value="salary-low">Salary: Low to High</option>
            <option value="company">Company Name</option>
          </select>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="filters-panel">
            <div className="filters-header">
              <h3>Filter Jobs</h3>
              <button 
                className="clear-filters"
                onClick={clearFilters}
              >
                Clear All
              </button>
            </div>

            <div className="filters-grid">
              {/* Location Filter */}
              <div className="filter-group">
                <label>Location</label>
                <select
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                >
                  <option value="">All Locations</option>
                  {filterOptions.locations.map(location => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Job Type Filter */}
              <div className="filter-group">
                <label>Job Type</label>
                <select
                  value={filters.jobType}
                  onChange={(e) => handleFilterChange('jobType', e.target.value)}
                >
                  <option value="">All Types</option>
                  {filterOptions.jobTypes.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Experience Filter */}
              <div className="filter-group">
                <label>Experience</label>
                <select
                  value={filters.experience}
                  onChange={(e) => handleFilterChange('experience', e.target.value)}
                >
                  <option value="">Any Experience</option>
                  {filterOptions.experienceLevels.map(level => (
                    <option key={level} value={level}>
                      {level} years
                    </option>
                  ))}
                </select>
              </div>

              {/* Salary Range Filter */}
              <div className="filter-group">
                <label>Salary Range</label>
                <select
                  value={filters.salaryRange}
                  onChange={(e) => handleFilterChange('salaryRange', e.target.value)}
                >
                  <option value="">Any Salary</option>
                  {filterOptions.salaryRanges.map(range => (
                    <option key={range} value={range}>
                      {range.replace('-', ' - ').replace('+', '+')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Company Filter */}
              <div className="filter-group">
                <label>Company</label>
                <select
                  value={filters.company}
                  onChange={(e) => handleFilterChange('company', e.target.value)}
                >
                  <option value="">All Companies</option>
                  {filterOptions.companies.map(company => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  /**
   * Render jobs grid
   */
  const renderJobsGrid = () => {
    if (loading) {
      return (
        <div className="jobs-loading">
          <Loader size="lg" text="Loading jobs..." />
        </div>
      )
    }

    if (filteredJobs.length === 0) {
      return (
        <div className="no-jobs-found">
          <div className="no-jobs-icon">
            <Search size={48} />
          </div>
          <h3>No jobs found</h3>
          <p>
            {searchTerm || Object.values(filters).some(Boolean)
              ? 'Try adjusting your search or filters to find more jobs.'
              : 'There are currently no job openings matching your criteria.'
            }
          </p>
          {(searchTerm || Object.values(filters).some(Boolean)) && (
            <button 
              className="btn btn-outline"
              onClick={clearFilters}
            >
              Clear Search & Filters
            </button>
          )}
        </div>
      )
    }

    return (
      <div className="jobs-grid">
        {filteredJobs.map(renderJobCard)}
      </div>
    )
  }

  /**
   * Render stats section
   */
  const renderStats = () => (
    <div className="jobs-stats">
      <div className="stat-item">
        <span className="stat-number">{jobs.length}</span>
        <span className="stat-label">Total Jobs</span>
      </div>
      <div className="stat-item">
        <span className="stat-number">
          {jobs.filter(job => !isDeadlinePassed(job.applicationDeadline)).length}
        </span>
        <span className="stat-label">Active Jobs</span>
      </div>
      <div className="stat-item">
        <span className="stat-number">
          {[...new Set(jobs.map(job => job.company))].length}
        </span>
        <span className="stat-label">Companies</span>
      </div>
    </div>
  )

  return (
    <div className="jobs-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <h1>Job Portal</h1>
          <p>Find your next career opportunity in the built environment sector</p>
        </div>

        {/* Stats */}
        {!loading && jobs.length > 0 && renderStats()}

        {/* Search and Filters */}
        {renderSearchAndFilters()}

        {/* Jobs Grid */}
        {renderJobsGrid()}

        {/* Login Prompt for Non-Authenticated Users */}
        {!isAuthenticated && (
          <div className="login-promotion">
            <div className="promotion-content">
              <h3>Unlock Full Job Details</h3>
              <p>
                Sign in to view complete job descriptions, see your compatibility score, 
                and apply for positions directly.
              </p>
              <div className="promotion-actions">
                <button className="btn btn-primary">
                  Sign In
                </button>
                <button className="btn btn-outline">
                  Create Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Jobs