import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import { useApi } from '../../hooks/useApi';
import { publishingAPI } from '../../services/api/publishing';
import {
  Search,
  Filter,
  FileText,
  Calendar,
  Users,
  TrendingUp,
  Eye,
  Download,
  Plus,
  BookOpen
} from 'lucide-react';
import Loader from '../../components/common/Loader/Loader';

/**
 * Publishing House Main Page
 * Displays journals, publications, and submission opportunities
 */
const Publishing = () => {
  const { user, isAuthenticated } = useAuth();
  const { showNotification } = useNotification();

  const [journals, setJournals] = useState([]);
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('journals');
  const [filter, setFilter] = useState('all');

  // API hooks
  const [fetchJournalsApi] = useApi(publishingAPI.getJournals);
  const [fetchPublicationsApi] = useApi(publishingAPI.getPublishedArticles);

  /**
   * Load data based on active tab
   */
  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);

    try {
      if (activeTab === 'journals') {
        const journalsData = await fetchJournalsApi(null, {
          showError: true,
          errorMessage: 'Failed to load journals'
        });
        setJournals(journalsData || []);
      } else if (activeTab === 'publications') {
        const publicationsData = await fetchPublicationsApi(null, {
          showError: true,
          errorMessage: 'Failed to load publications'
        });
        setPublications(publicationsData || []);
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filter data based on search term and filter
   */
  const getFilteredData = () => {
    const data = activeTab === 'journals' ? journals : publications;
    
    let filtered = data.filter(item =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.keywords && item.keywords.some(kw => 
        kw.toLowerCase().includes(searchTerm.toLowerCase())
      ))
    );

    if (filter !== 'all') {
      filtered = filtered.filter(item => item.accessType === filter);
    }

    return filtered;
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  /**
   * Get access type badge
   */
  const getAccessBadge = (accessType) => {
    const config = {
      open: { label: 'Open Access', color: 'green' },
      paid: { label: 'Subscription', color: 'blue' },
      sso: { label: 'Institutional', color: 'purple' }
    };

    const { label, color } = config[accessType] || { label: accessType, color: 'gray' };

    return (
      <span className={`access-badge ${color}`}>
        {label}
      </span>
    );
  };

  const filteredData = getFilteredData();

  return (
    <div className="publishing-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-text">
              <h1>Publishing House</h1>
              <p>
                Discover academic journals, submit your research, and access 
                cutting-edge publications in the built environment
              </p>
            </div>
            {isAuthenticated && (
              <Link to="/publishing/submit" className="btn btn-primary btn-large">
                <Plus size={20} />
                Submit Manuscript
              </Link>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-icon">
              <BookOpen size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{journals.length}</div>
              <div className="stat-label">Active Journals</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <FileText size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{publications.length}</div>
              <div className="stat-label">Publications</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">1,200+</div>
              <div className="stat-label">Researchers</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-number">3.2</div>
              <div className="stat-label">Avg. Impact Factor</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="publishing-tabs">
          <nav className="tabs-navigation">
            <button
              className={`tab-button ${activeTab === 'journals' ? 'active' : ''}`}
              onClick={() => setActiveTab('journals')}
            >
              <BookOpen size={18} />
              Journals
            </button>
            <button
              className={`tab-button ${activeTab === 'publications' ? 'active' : ''}`}
              onClick={() => setActiveTab('publications')}
            >
              <FileText size={18} />
              Publications
            </button>
            {isAuthenticated && (
              <button
                className={`tab-button ${activeTab === 'mysubmissions' ? 'active' : ''}`}
                onClick={() => setActiveTab('mysubmissions')}
              >
                <FileText size={18} />
                My Submissions
              </button>
            )}
          </nav>
        </div>

        {/* Search and Filter */}
        <div className="search-filter-section">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-options">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Access Types</option>
              <option value="open">Open Access</option>
              <option value="paid">Subscription</option>
              <option value="sso">Institutional</option>
            </select>
          </div>
        </div>

        {/* Content Area */}
        <div className="content-area">
          {loading ? (
            <div className="loading-state">
              <Loader size="lg" text={`Loading ${activeTab}...`} />
            </div>
          ) : activeTab === 'journals' ? (
            <JournalsGrid journals={filteredData} />
          ) : activeTab === 'publications' ? (
            <PublicationsGrid publications={filteredData} />
          ) : (
            <MySubmissionsSection />
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Journals Grid Component
 */
const JournalsGrid = ({ journals }) => {
  if (journals.length === 0) {
    return (
      <div className="empty-state">
        <BookOpen size={48} />
        <h3>No Journals Found</h3>
        <p>No journals match your search criteria.</p>
      </div>
    );
  }

  return (
    <div className="journals-grid">
      {journals.map((journal) => (
        <div key={journal.id} className="journal-card">
          <div className="journal-header">
            <div className="journal-title">
              <h3>{journal.title}</h3>
              {getAccessBadge(journal.accessType)}
            </div>
            {journal.impactFactor && (
              <div className="impact-factor">
                <TrendingUp size={16} />
                {journal.impactFactor}
              </div>
            )}
          </div>

          <p className="journal-description">
            {journal.description}
          </p>

          <div className="journal-meta">
            <div className="meta-item">
              <FileText size={16} />
              <span>{journal.articleCount} articles</span>
            </div>
            <div className="meta-item">
              <Calendar size={16} />
              <span>Founded {new Date(journal.createdAt).getFullYear()}</span>
            </div>
            {journal.submissionDeadline && (
              <div className="meta-item">
                <Calendar size={16} />
                <span>Deadline: {formatDate(journal.submissionDeadline)}</span>
              </div>
            )}
          </div>

          {journal.keywords && (
            <div className="journal-keywords">
              {journal.keywords.slice(0, 3).map((keyword, index) => (
                <span key={index} className="keyword-tag">
                  {keyword}
                </span>
              ))}
              {journal.keywords.length > 3 && (
                <span className="keyword-more">
                  +{journal.keywords.length - 3} more
                </span>
              )}
            </div>
          )}

          <div className="journal-actions">
            <Link
              to={`/publishing/journals/${journal.id}`}
              className="btn btn-outline"
            >
              View Journal
            </Link>
            <Link
              to={`/publishing/submit?journal=${journal.id}`}
              className="btn btn-primary"
            >
              Submit Paper
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Publications Grid Component
 */
const PublicationsGrid = ({ publications }) => {
  if (publications.length === 0) {
    return (
      <div className="empty-state">
        <FileText size={48} />
        <h3>No Publications Found</h3>
        <p>No publications match your search criteria.</p>
      </div>
    );
  }

  return (
    <div className="publications-grid">
      {publications.map((publication) => (
        <div key={publication.id} className="publication-card">
          <div className="publication-header">
            <h3>
              <Link to={`/publishing/articles/${publication.id}`}>
                {publication.title}
              </Link>
            </h3>
            {getAccessBadge(publication.accessType)}
          </div>

          <div className="publication-authors">
            {publication.authors.slice(0, 3).map((author, index) => (
              <span key={index} className="author-name">
                {author.firstName} {author.lastName}
                {index < Math.min(publication.authors.length, 3) - 1 && ', '}
              </span>
            ))}
            {publication.authors.length > 3 && (
              <span className="author-more">et al.</span>
            )}
          </div>

          <p className="publication-abstract">
            {publication.abstract.substring(0, 150)}...
          </p>

          <div className="publication-meta">
            <div className="meta-item">
              <FileText size={14} />
              <span>{publication.journal?.name}</span>
            </div>
            <div className="meta-item">
              <Calendar size={14} />
              <span>{formatDate(publication.publishedDate)}</span>
            </div>
            <div className="meta-item">
              <Eye size={14} />
              <span>{publication.viewCount || 0} views</span>
            </div>
            <div className="meta-item">
              <Download size={14} />
              <span>{publication.downloadCount || 0} downloads</span>
            </div>
          </div>

          {publication.keywords && (
            <div className="publication-keywords">
              {publication.keywords.slice(0, 4).map((keyword, index) => (
                <span key={index} className="keyword-tag small">
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

/**
 * My Submissions Section
 */
const MySubmissionsSection = () => {
  return (
    <div className="my-submissions-section">
      <div className="section-header">
        <h2>My Submissions</h2>
        <Link to="/publishing/submissions" className="btn btn-primary">
          View All Submissions
        </Link>
      </div>
      <div className="submissions-overview">
        <p>Track and manage your manuscript submissions in one place.</p>
        <Link to="/publishing/submissions" className="btn btn-outline">
          Go to Submission Manager
        </Link>
      </div>
    </div>
  );
};

export default Publishing;