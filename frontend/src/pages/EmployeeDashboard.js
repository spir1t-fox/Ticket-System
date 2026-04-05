import React, { useState, useEffect, Fragment } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import './EmployeeDashboard.css';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('raise-ticket');
  const [tickets, setTickets] = useState([]);
  const [ticketHistory, setTicketHistory] = useState([]);
  const [expandedTicket, setExpandedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form state for ticket creation
  const [formData, setFormData] = useState({
    category: '',
    priority: '',
    description: ''
  });

  // Categories and priorities for dropdowns
  const categories = ['Hardware', 'Software', 'Network'];
  const priorities = ['Low', 'Medium', 'High'];

  // Fetch employee tickets on component mount
  useEffect(() => {
    if (activeSection === 'my-tickets') {
      fetchEmployeeTickets();
    } else if (activeSection === 'ticket-history') {
      fetchTicketHistory();
    }
  }, [activeSection]);

  const fetchTicketHistory = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await authService.getEmployeeTicketHistory();
      if (response.success) {
        // Sort by most recent first
        const sortedHistory = (response.data || []).sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        setTicketHistory(sortedHistory);
      } else {
        setError('Failed to fetch ticket history');
      }
    } catch (error) {
      console.error('Error fetching ticket history:', error);
      setError('Failed to load ticket history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeTickets = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await authService.getEmployeeTickets();
      if (response.success) {
        setTickets(response.data || []);
      } else {
        setError('Failed to fetch tickets');
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      setError('Failed to load tickets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleTicketExpansion = (ticketId) => {
    setExpandedTicket(expandedTicket === ticketId ? null : ticketId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form - only check fields that exist in UI
    if (!formData.description.trim()) {
      setError('Description is required');
      return;
    }
    
    if (!formData.category) {
      setError('Please select a category');
      return;
    }
    
    if (!formData.priority) {
      setError('Please select a priority');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // Auto-generate title from description for backend compatibility
      const description = formData.description.trim();
      const title = description.length > 50 
        ? description.substring(0, 47) + '...'
        : description;
      
      const ticketData = {
        title: title,
        category: formData.category,
        priority: formData.priority,
        description: description
      };

      console.log('Creating ticket with payload:', ticketData);
      const response = await authService.createTicket(ticketData);
      console.log('API response:', response);
      
      if (response.success) {
        setSuccess('Ticket created successfully!');
        
        // Reset form
        setFormData({
          category: '',
          priority: '',
          description: ''
        });
        
        // Switch to My Tickets section to show the new ticket
        setActiveSection('my-tickets');
        fetchEmployeeTickets();
      } else {
        console.error('API Error Response:', response);
        setError(response.message || 'Failed to create ticket');
      }
    } catch (error) {
      console.error('Network/Client Error:', error);
      setError('Failed to create ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      category: '',
      priority: '',
      description: ''
    });
    setError('');
    setSuccess('');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateShort = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPriorityBadge = (priority) => {
    const priorityClasses = {
      'Low': 'priority-low',
      'Medium': 'priority-medium',
      'High': 'priority-high'
    };
    
    return (
      <span className={`priority-badge ${priorityClasses[priority] || 'priority-medium'}`}>
        {priority}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      'Open': 'status-open',
      'In Progress': 'status-progress',
      'Resolved': 'status-resolved',
      'Closed': 'status-closed'
    };
    
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-open'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="employee-dashboard">
      {/* Navigation Bar */}
      <div className="navbar">
        <div className="navbar-left">
          <h1 className="app-title">FlowDesk</h1>
        </div>
        <div className="navbar-right">
          <span className="user-name">Welcome, {user?.name || 'Employee'}</span>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="dashboard-content">
        {/* Section Tabs */}
        <div className="section-tabs">
          <button 
            className={`tab-btn ${activeSection === 'raise-ticket' ? 'active' : ''}`} 
            onClick={() => setActiveSection('raise-ticket')}
          >
            Create Ticket
          </button>
          <button 
            className={`tab-btn ${activeSection === 'my-tickets' ? 'active' : ''}`} 
            onClick={() => setActiveSection('my-tickets')}
          >
            My Tickets
          </button>
          <button 
            className={`tab-btn ${activeSection === 'ticket-history' ? 'active' : ''}`} 
            onClick={() => setActiveSection('ticket-history')}
          >
            Ticket History
          </button>
        </div>

        {/* Raise Ticket Section */}
        {activeSection === 'raise-ticket' && (
          <div className="raise-ticket-section">
            <div className="section-header">
              <h2>Create New Ticket</h2>
            </div>
            
            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="ticket-form">
             

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="category" className="form-label">
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="form-control"
                    disabled={submitting}
                  >
                    <option value="" disabled selected>
                      Select Category
                    </option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="priority" className="form-label">
                    Priority
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="form-control"
                    disabled={submitting}
                  >
                    <option value="" disabled selected>
                      Select Priority
                    </option>
                    {priorities.map(priority => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description" className="form-label">
                  Issue Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="form-control"
                  placeholder="Describe your issue in detail"
                  rows="6"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={submitting}
                >
                  {submitting ? (
                    <div className="loading">
                      <div className="spinner"></div>
                      Creating...
                    </div>
                  ) : (
                    'Submit'
                  )}
                </button>
                
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleReset}
                  disabled={submitting}
                >
                  Reset
                </button>
              </div>
            </form>
          </div>
        )}

        {/* My Tickets Section */}
        {activeSection === 'my-tickets' && (
          <div className="my-tickets-section">
            <div className="section-header">
              <h2>My Tickets</h2>
              <button 
                onClick={fetchEmployeeTickets}
                className="btn btn-secondary btn-sm"
                disabled={loading}
              >
                Refresh
              </button>
            </div>

            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading your tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <div className="empty-state">
                <p>No tickets found. Click "Raise Ticket" to create your first ticket.</p>
              </div>
            ) : (
              <div className="ticket-table-container">
                <table className="ticket-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map(ticket => (
                      <tr key={ticket.ticketId}>
                        <td className="ticket-id">#{ticket.ticketId}</td>
                        <td className="ticket-title">{ticket.title}</td>
                        <td className="ticket-category">{ticket.category}</td>
                        <td className="ticket-priority">
                          {getPriorityBadge(ticket.priority)}
                        </td>
                        <td className="ticket-status">
                          {getStatusBadge(ticket.status)}
                        </td>
                        <td className="ticket-date">{formatDate(ticket.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Ticket History Section */}
        {activeSection === 'ticket-history' && (
          <div className="ticket-history-section">
            <div className="section-header">
              <h2>Ticket History</h2>
              <button 
                onClick={fetchTicketHistory}
                className="btn btn-secondary btn-sm"
                disabled={loading}
              >
                Refresh
              </button>
            </div>

            {error && (
              <div className="alert alert-error">
                {error}
              </div>
            )}

            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading ticket history...</p>
              </div>
            ) : ticketHistory.length === 0 ? (
              <div className="empty-state">
                <p>No ticket history found.</p>
              </div>
            ) : (
              <div className="history-table-container">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Created Date</th>
                      <th>Last Updated</th>
                      <th>Status</th>
                      <th>Admin Remarks</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ticketHistory.map(ticket => (
                      <Fragment key={ticket.ticketId}>
                        <tr className="history-row">
                          <td className="ticket-id">#{ticket.ticketId}</td>
                          <td className="ticket-subject">{ticket.title}</td>
                          <td className="ticket-date">{formatDateShort(ticket.createdAt)}</td>
                          <td className="ticket-date">{formatDateShort(ticket.updatedAt)}</td>
                          <td className="ticket-status">
                            {getStatusBadge(ticket.status)}
                          </td>
                          <td className="ticket-remarks">
                            {ticket.adminRemarks ? (
                              <span className="remarks-text">
                                {ticket.adminRemarks.length > 50 
                                  ? `${ticket.adminRemarks.substring(0, 50)}...` 
                                  : ticket.adminRemarks}
                              </span>
                            ) : (
                              <span className="no-remarks">No remarks</span>
                            )}
                          </td>
                          <td className="ticket-actions">
                            <button 
                              className="btn btn-sm btn-outline"
                              onClick={() => toggleTicketExpansion(ticket.ticketId)}
                            >
                              {expandedTicket === ticket.ticketId ? 'Hide' : 'View'}
                            </button>
                          </td>
                        </tr>
                        
                        {expandedTicket === ticket.ticketId && (
                          <tr className="expanded-row">
                            <td colSpan="7">
                              <div className="expanded-content">
                                <h4>Ticket Details - #{ticket.ticketId}</h4>
                                
                                <div className="detail-grid">
                                  <div className="detail-item">
                                    <strong>Category:</strong> {ticket.category}
                                  </div>
                                  <div className="detail-item">
                                    <strong>Priority:</strong> 
                                    <span className={`priority-badge priority-${ticket.priority.toLowerCase()}`}>
                                      {ticket.priority}
                                    </span>
                                  </div>
                                  <div className="detail-item">
                                    <strong>Description:</strong>
                                    <p>{ticket.description}</p>
                                  </div>
                                </div>

                                <div className="timeline-section">
                                  <h5>Status Timeline</h5>
                                  <div className="timeline">
                                    <div className="timeline-item">
                                      <div className="timeline-dot created"></div>
                                      <div className="timeline-content">
                                        <strong>Ticket Created</strong>
                                        <p>{formatDate(ticket.createdAt)}</p>
                                      </div>
                                    </div>
                                    
                                    {ticket.statusHistory && ticket.statusHistory.map((history, index) => (
                                      <div key={index} className="timeline-item">
                                        <div className={`timeline-dot ${history.status.toLowerCase().replace(' ', '-')}`}></div>
                                        <div className="timeline-content">
                                          <strong>Status changed to {history.status}</strong>
                                          <p>{formatDate(history.timestamp)}</p>
                                          {history.remarks && (
                                            <p className="timeline-remarks">
                                              <strong>Remarks:</strong> {history.remarks}
                                            </p>
                                          )}
                                          <p className="timeline-updated-by">
                                                <strong>Updated by:</strong> {history.updatedBy || 'System'}
                                            </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {ticket.adminRemarks && (
                                  <div className="remarks-section">
                                    <h5>Admin Remarks</h5>
                                    <div className="remarks-box">
                                      {ticket.adminRemarks}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
