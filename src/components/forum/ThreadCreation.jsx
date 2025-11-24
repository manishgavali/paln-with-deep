import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useNotification } from '../../../contexts/NotificationContext';
import { useApi } from '../../../hooks/useApi';
import { forumAPI } from '../../../services/api/forum';
import {
  Tag,
  Eye,
  Lock,
  Pin,
  HelpCircle,
  Code,
  Image,
  Link,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Send,
  Save,
  X
} from 'lucide-react';
import Loader from '../../common/Loader/Loader';

/**
 * Thread Creation Component
 * Rich text editor for creating new discussion threads
 */
const ThreadCreation = () => {
  const { user, isAuthenticated } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  // State management
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    forumId: '',
    tags: [],
    isQuestion: false,
    isAnonymous: false,
    notifyReplies: true
  });

  const [forums, setForums] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [tempTag, setTempTag] = useState('');
  const [errors, setErrors] = useState({});

  // Refs
  const contentEditableRef = useRef(null);

  // API hooks
  const [fetchForumsApi] = useApi(forumAPI.getForums);
  const [createThreadApi] = useApi(forumAPI.createThread);

  /**
   * Load forums on component mount
   */
  React.useEffect(() => {
    if (isAuthenticated) {
      loadForums();
    }
  }, [isAuthenticated]);

  const loadForums = async () => {
    try {
      const forumsData = await fetchForumsApi(null, {
        showError: true,
        errorMessage: 'Failed to load forums'
      });
      setForums(forumsData || []);
    } catch (error) {
      // Error handled by useApi hook
    }
  };

  /**
   * Handle form input changes
   */
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  /**
   * Handle tag addition
   */
  const handleAddTag = () => {
    if (tempTag.trim() && !formData.tags.includes(tempTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tempTag.trim()]
      }));
      setTempTag('');
    }
  };

  /**
   * Handle tag removal
   */
  const handleRemoveTag = (index) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };

  /**
   * Handle tag input key press
   */
  const handleTagKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  /**
   * Format text in editor
   */
  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    contentEditableRef.current?.focus();
  };

  /**
   * Insert content at cursor
   */
  const insertContent = (type) => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    
    switch (type) {
      case 'code':
        const code = document.createElement('code');
        code.textContent = selection.toString() || 'code';
        range.insertNode(code);
        break;
      case 'link':
        const url = prompt('Enter URL:');
        if (url) {
          const link = document.createElement('a');
          link.href = url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = selection.toString() || 'Link';
          range.insertNode(link);
        }
        break;
      default:
        break;
    }
    
    contentEditableRef.current?.focus();
  };

  /**
   * Validate form
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length < 10) {
      newErrors.title = 'Title must be at least 10 characters';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    } else if (formData.content.length < 20) {
      newErrors.content = 'Content must be at least 20 characters';
    }

    if (!formData.forumId) {
      newErrors.forumId = 'Please select a forum';
    }

    if (formData.tags.length === 0) {
      newErrors.tags = 'At least one tag is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Save draft
   */
  const handleSaveDraft = async () => {
    if (!validateForm()) {
      showNotification('Please fix the errors before saving', 'error');
      return;
    }

    setSaving(true);

    try {
      const draftData = {
        ...formData,
        isDraft: true
      };

      const result = await createThreadApi(draftData, {
        successMessage: 'Draft saved successfully'
      });

      if (result) {
        navigate('/forum/my-threads');
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setSaving(false);
    }
  };

  /**
   * Create thread
   */
  const handleCreateThread = async () => {
    if (!validateForm()) {
      showNotification('Please fix the errors before posting', 'error');
      return;
    }

    setLoading(true);

    try {
      const threadData = {
        ...formData,
        isDraft: false
      };

      const result = await createThreadApi(threadData, {
        successMessage: 'Thread created successfully!'
      });

      if (result) {
        navigate(`/forum/threads/${result.id}`);
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setLoading(false);
    }
  };

  /**
   * Toggle preview
   */
  const togglePreview = () => {
    setPreview(!preview);
  };

  if (!isAuthenticated) {
    return (
      <div className="thread-creation-page">
        <div className="container">
          <div className="auth-required">
            <h2>Authentication Required</h2>
            <p>Please sign in to create discussion threads.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="thread-creation-page">
      <div className="container">
        <div className="creation-header">
          <h1>Create New Thread</h1>
          <p>Start a discussion and engage with the community</p>
        </div>

        <div className="creation-layout">
          {/* Main Editor */}
          <div className="editor-main">
            <div className="editor-card">
              {/* Thread Type Selection */}
              <div className="form-section">
                <h3>Thread Type</h3>
                <div className="type-selection">
                  <label className="type-option">
                    <input
                      type="radio"
                      name="threadType"
                      checked={!formData.isQuestion}
                      onChange={() => handleInputChange('isQuestion', false)}
                    />
                    <div className="option-content">
                      <MessageSquare size={24} />
                      <div>
                        <strong>Discussion</strong>
                        <span>Share ideas and start conversations</span>
                      </div>
                    </div>
                  </label>

                  <label className="type-option">
                    <input
                      type="radio"
                      name="threadType"
                      checked={formData.isQuestion}
                      onChange={() => handleInputChange('isQuestion', true)}
                    />
                    <div className="option-content">
                      <HelpCircle size={24} />
                      <div>
                        <strong>Question</strong>
                        <span>Ask for help and get answers</span>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Basic Information */}
              <div className="form-section">
                <h3>Thread Details</h3>
                
                <div className="form-group">
                  <label className="form-label required">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className={`form-input ${errors.title ? 'error' : ''}`}
                    placeholder="Enter a clear and descriptive title..."
                  />
                  {errors.title && <span className="error-message">{errors.title}</span>}
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label required">Forum</label>
                    <select
                      value={formData.forumId}
                      onChange={(e) => handleInputChange('forumId', e.target.value)}
                      className={`form-select ${errors.forumId ? 'error' : ''}`}
                    >
                      <option value="">Select a forum</option>
                      {forums.map(forum => (
                        <option key={forum.id} value={forum.id}>
                          {forum.name}
                        </option>
                      ))}
                    </select>
                    {errors.forumId && <span className="error-message">{errors.forumId}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Post As</label>
                    <div className="radio-group">
                      <label className="radio-label">
                        <input
                          type="radio"
                          checked={!formData.isAnonymous}
                          onChange={() => handleInputChange('isAnonymous', false)}
                        />
                        <span>{user.firstName} {user.lastName}</span>
                      </label>
                      <label className="radio-label">
                        <input
                          type="radio"
                          checked={formData.isAnonymous}
                          onChange={() => handleInputChange('isAnonymous', true)}
                        />
                        <span>Anonymous</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Editor */}
              <div className="form-section">
                <div className="editor-header">
                  <h3>Content</h3>
                  <div className="editor-actions">
                    <button
                      type="button"
                      onClick={togglePreview}
                      className="btn btn-outline btn-small"
                    >
                      <Eye size={16} />
                      {preview ? 'Edit' : 'Preview'}
                    </button>
                  </div>
                </div>

                {preview ? (
                  <div className="preview-content">
                    <div 
                      className="thread-preview"
                      dangerouslySetInnerHTML={{ __html: formData.content }}
                    />
                  </div>
                ) : (
                  <>
                    <div className="toolbar">
                      <div className="toolbar-group">
                        <button
                          type="button"
                          onClick={() => formatText('bold')}
                          className="toolbar-button"
                          title="Bold"
                        >
                          <Bold size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => formatText('italic')}
                          className="toolbar-button"
                          title="Italic"
                        >
                          <Italic size={16} />
                        </button>
                      </div>

                      <div className="toolbar-group">
                        <button
                          type="button"
                          onClick={() => formatText('insertUnorderedList')}
                          className="toolbar-button"
                          title="Bullet List"
                        >
                          <List size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => formatText('insertOrderedList')}
                          className="toolbar-button"
                          title="Numbered List"
                        >
                          <ListOrdered size={16} />
                        </button>
                      </div>

                      <div className="toolbar-group">
                        <button
                          type="button"
                          onClick={() => formatText('formatBlock', 'blockquote')}
                          className="toolbar-button"
                          title="Quote"
                        >
                          <Quote size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => insertContent('code')}
                          className="toolbar-button"
                          title="Code"
                        >
                          <Code size={16} />
                        </button>
                      </div>

                      <div className="toolbar-group">
                        <button
                          type="button"
                          onClick={() => insertContent('link')}
                          className="toolbar-button"
                          title="Insert Link"
                        >
                          <Link size={16} />
                        </button>
                      </div>
                    </div>

                    <div
                      ref={contentEditableRef}
                      contentEditable
                      className="content-editor"
                      onInput={(e) => handleInputChange('content', e.currentTarget.innerHTML)}
                      dangerouslySetInnerHTML={{ __html: formData.content }}
                      placeholder="Write your thread content here... Be clear and provide context for better discussions."
                    />

                    {errors.content && (
                      <span className="error-message">{errors.content}</span>
                    )}

                    <div className="editor-footer">
                      <div className="character-count">
                        {formData.content.replace(/<[^>]*>/g, '').length} characters
                      </div>
                      <div className="word-count">
                        {formData.content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length} words
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Tags */}
              <div className="form-section">
                <h3>Tags</h3>
                <p className="section-description">
                  Add relevant tags to help others find your thread
                </p>
                
                <div className="tags-input">
                  <div className="input-with-button">
                    <input
                      type="text"
                      value={tempTag}
                      onChange={(e) => setTempTag(e.target.value)}
                      onKeyPress={handleTagKeyPress}
                      className="form-input"
                      placeholder="Add tags (e.g., urban-planning, sustainability, housing)..."
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="btn btn-primary"
                      disabled={!tempTag.trim()}
                    >
                      <Plus size={16} />
                      Add
                    </button>
                  </div>
                </div>

                {errors.tags && (
                  <span className="error-message">{errors.tags}</span>
                )}

                <div className="tags-list">
                  {formData.tags.map((tag, index) => (
                    <div key={index} className="tag-item">
                      <Tag size={14} />
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(index)}
                        className="tag-remove"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Settings */}
              <div className="form-section">
                <h3>Settings</h3>
                <div className="settings-grid">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.notifyReplies}
                      onChange={(e) => handleInputChange('notifyReplies', e.target.checked)}
                    />
                    <span className="checkbox-text">
                      Notify me of replies
                    </span>
                  </label>
                </div>
              </div>

              {/* Submission Actions */}
              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => navigate('/forum')}
                  className="btn btn-outline btn-large"
                >
                  Cancel
                </button>
                
                <div className="action-buttons">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={saving}
                    className="btn btn-outline btn-large"
                  >
                    {saving ? <Loader size="sm" /> : <Save size={16} />}
                    Save Draft
                  </button>
                  
                  <button
                    type="button"
                    onClick={handleCreateThread}
                    disabled={loading}
                    className="btn btn-primary btn-large"
                  >
                    {loading ? <Loader size="sm" /> : <Send size={16} />}
                    {formData.isQuestion ? 'Ask Question' : 'Create Thread'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="creation-sidebar">
            <div className="sidebar-card">
              <h3>Creating a Good Thread</h3>
              <div className="tips-list">
                <div className="tip-item">
                  <strong>Be Specific:</strong>
                  <span>Use clear and descriptive titles</span>
                </div>
                <div className="tip-item">
                  <strong>Provide Context:</strong>
                  <span>Include relevant background information</span>
                </div>
                <div className="tip-item">
                  <strong>Use Proper Tags:</strong>
                  <span>Help others find your thread with relevant tags</span>
                </div>
                <div className="tip-item">
                  <strong>Be Respectful:</strong>
                  <span>Maintain a professional and constructive tone</span>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <h3>Community Guidelines</h3>
              <div className="guidelines-list">
                <div className="guideline-item">
                  <strong>No Spam:</strong>
                  <span>Post relevant content only</span>
                </div>
                <div className="guideline-item">
                  <strong>Be Helpful:</strong>
                  <span>Provide constructive feedback</span>
                </div>
                <div className="guideline-item">
                  <strong>Respect Privacy:</strong>
                  <span>Don't share personal information</span>
                </div>
                <div className="guideline-item">
                  <strong>Cite Sources:</strong>
                  <span>Provide references when appropriate</span>
                </div>
              </div>
            </div>

            {formData.isQuestion && (
              <div className="sidebar-card">
                <h3>Asking Good Questions</h3>
                <div className="tips-list">
                  <div className="tip-item">
                    <strong>State the Problem:</strong>
                    <span>Clearly describe what you're trying to solve</span>
                  </div>
                  <div className="tip-item">
                    <strong>Show Your Work:</strong>
                    <span>Share what you've already tried</span>
                  </div>
                  <div className="tip-item">
                    <strong>Be Specific:</strong>
                    <span>Provide relevant details and context</span>
                  </div>
                  <div className="tip-item">
                    <strong>Follow Up:</strong>
                    <span>Respond to answers and mark solutions</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThreadCreation;