import React, { useState, useEffect, Fragment } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('');
  const [tickets, setTickets] = useState([]);
  const [ticketHistory, setTicketHistory] = useState([]);
  const [expandedTicket, setExpandedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reports, setReports] = useState({
    total: 0,
    open: 0,
    pending: 0,
    resolved: 0
  });

  // Form state for ticket update
  const [updateForm, setUpdateForm] = useState({
    ticketId: '',
    currentStatus: '',
    newStatus: '',
    remarks: ''
  });

  // Status options for dropdown
  const statusOptions = ['Open', 'Pending', 'Resolved'];

  // Fetch data on component mount
  useEffect(() => {
    fetchReports();
  }, []);

  // Fetch tickets when View Tickets section is active
  useEffect(() => {
    if (activeSection === 'view-tickets') {
      fetchTickets();
    } else if (activeSection === 'ticket-history') {
      fetchTicketHistory();
    }
  }, [activeSection]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await authService.getAllTickets();
      if (response.success) {
        setTickets(response.data?.content || []);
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

  const fetchTicketHistory = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await authService.getAdminTicketHistory();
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

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Mock reports data for now - replace with actual API call
      const mockReports = {
        total: tickets.length || 0,
        open: tickets.filter(t => t.status === 'Open').length,
        pending: tickets.filter(t => t.status === 'Pending').length,
        resolved: tickets.filter(t => t.status === 'Resolved').length
      };
      
      setReports(mockReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setError('Failed to load reports. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleTicketExpansion = (ticketId) => {
    setExpandedTicket(expandedTicket === ticketId ? null : ticketId);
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

  const handleUpdateFormChange = (e) => {
    const { name, value } = e.target;
    setUpdateForm(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleTicketIdSearch = async () => {
    if (!updateForm.ticketId.trim()) {
      setError('Please enter a ticket ID');
      return;
    }

    try {
      setError('');
      const response = await authService.getTicketById(updateForm.ticketId.trim());
      if (response.success) {
        setUpdateForm(prev => ({
          ...prev,
          currentStatus: response.data.status
        }));
      } else {
        setError('Ticket not found');
      }
    } catch (error) {
      console.error('Error fetching ticket:', error);
      setError('Failed to fetch ticket details');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!updateForm.ticketId.trim()) {
      setError('Please enter a ticket ID');
      return;
    }
    
    if (!updateForm.newStatus) {
      setError('Please select a new status');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const updateData = {
        status: updateForm.newStatus,
        remarks: updateForm.remarks.trim()
      };

      const response = await authService.updateTicketStatus(updateForm.ticketId.trim(), updateData);
      
      if (response.success) {
        setSuccess('Ticket status updated successfully!');
        
        // Reset form
        setUpdateForm({
          ticketId: '',
          currentStatus: '',
          newStatus: '',
          remarks: ''
        });
        
        // Refresh tickets list if active
        if (activeSection === 'view-tickets') {
          fetchTickets();
        }
      } else {
        setError(response.message || 'Failed to update ticket status');
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
      setError('Failed to update ticket status. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      'Open': 'status-open',
      'Pending': 'status-progress',
      'Resolved': 'status-resolved'
    };
    
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-open'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="admin-dashboard">
      {/* Navigation Bar */}
      <div className="navbar">
        <div className="navbar-left">
          <h1 className="app-title">Ticket Management System – Admin</h1>
        </div>
        <div className="navbar-right">
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Dashboard Content */}
      <div className="dashboard-content">
        {/* Action Cards */}
        <div className="action-cards">
          <div 
            className={`action-card ${activeSection === 'view-tickets' ? 'active' : ''}`}
            onClick={() => setActiveSection('view-tickets')}
          >
            <div className="card-icon">📋</div>
            <h3>View Tickets</h3>
            <p>See all support tickets</p>
          </div>

          <div 
            className={`action-card ${activeSection === 'update-status' ? 'active' : ''}`}
            onClick={() => setActiveSection('update-status')}
          >
            <div className="card-icon">🔄</div>
            <h3>Update Ticket Status</h3>
            <p>Change ticket status</p>
          </div>

          <div 
            className={`action-card ${activeSection === 'view-reports' ? 'active' : ''}`}
            onClick={() => setActiveSection('view-reports')}
          >
            <div className="card-icon">📊</div>
            <h3>View Reports</h3>
            <p>See ticket statistics</p>
          </div>

          <div 
            className={`action-card ${activeSection === 'ticket-history' ? 'active' : ''}`}
            onClick={() => setActiveSection('ticket-history')}
          >
            <div className="card-icon">📜</div>
            <h3>Ticket History</h3>
            <p>View complete ticket lifecycle</p>
          </div>
        </div>

        {/* Dynamic Content Sections */}
        {activeSection === 'view-tickets' && (
          <div className="content-section">
            <div className="section-header">
              <h2>All Tickets</h2>
              <button 
                onClick={fetchTickets}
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
                <p>Loading tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <div className="empty-state">
                <p>No tickets found.</p>
              </div>
            ) : (
              <div className="ticket-table-container">
                <table className="ticket-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Subject</th>
                      <th>Created Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map(ticket => (
                      <tr key={ticket.ticketId}>
                        <td className="ticket-id">#{ticket.ticketId}</td>
                        <td className="ticket-subject">{ticket.title}</td>
                        <td className="ticket-date">{formatDate(ticket.createdAt)}</td>
                        <td className="ticket-status">
                          {getStatusBadge(ticket.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeSection === 'update-status' && (
          <div className="content-section">
            <div className="section-header">
              <h2>Update Ticket Status</h2>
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

            <form onSubmit={handleStatusUpdate} className="update-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="ticketId" className="form-label">
                    Ticket ID *
                  </label>
                  <div className="input-group">
                    <input
                      type="text"
                      id="ticketId"
                      name="ticketId"
                      value={updateForm.ticketId}
                      onChange={handleUpdateFormChange}
                      className="form-control"
                      placeholder="Enter ticket ID"
                      required
                      disabled={submitting}
                    />
                    <button
                      type="button"
                      onClick={handleTicketIdSearch}
                      className="btn btn-secondary btn-sm"
                      disabled={submitting}
                    >
                      Search
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="currentStatus" className="form-label">
                    Current Status
                  </label>
                  <input
                    type="text"
                    id="currentStatus"
                    value={updateForm.currentStatus || 'Search ticket to see status'}
                    className="form-control"
                    readOnly
                    disabled
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="newStatus" className="form-label">
                    New Status *
                  </label>
                  <select
                    id="newStatus"
                    name="newStatus"
                    value={updateForm.newStatus}
                    onChange={handleUpdateFormChange}
                    className="form-control"
                    required
                    disabled={submitting}
                  >
                    <option value="">Select Status</option>
                    {statusOptions.map(status => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="remarks" className="form-label">
                  Remarks
                </label>
                <textarea
                  id="remarks"
                  name="remarks"
                  value={updateForm.remarks}
                  onChange={handleUpdateFormChange}
                  className="form-control"
                  placeholder="Add remarks about the status change"
                  rows="4"
                  disabled={submitting}
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? (
                    <div className="loading">
                      <div className="spinner"></div>
                      Updating...
                    </div>
                  ) : (
                    'Update Status'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeSection === 'view-reports' && (
          <div className="content-section">
            <div className="section-header">
              <h2>Ticket Reports</h2>
              <button 
                onClick={fetchReports}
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
                <p>Loading reports...</p>
              </div>
            ) : (
              <div className="reports-grid">
                <div className="stat-card">
                  <div className="stat-icon">📊</div>
                  <div className="stat-content">
                    <h3>Total Tickets</h3>
                    <div className="stat-number">{reports.total}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔴</div>
                  <div className="stat-content">
                    <h3>Open Tickets</h3>
                    <div className="stat-number">{reports.open}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🟡</div>
                  <div className="stat-content">
                    <h3>Pending Tickets</h3>
                    <div className="stat-number">{reports.pending}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🟢</div>
                  <div className="stat-content">
                    <h3>Resolved Tickets</h3>
                    <div className="stat-number">{reports.resolved}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeSection === 'ticket-history' && (
          <div className="content-section">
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
                      <th>Employee Name</th>
                      <th>Subject</th>
                      <th>Created Date</th>
                      <th>Status Timeline</th>
                      <th>Current Status</th>
                      <th>Last Updated By</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ticketHistory.map(ticket => (
                      <Fragment key={ticket.ticketId}>
                        <tr className="history-row">
                          <td className="ticket-id">#{ticket.ticketId}</td>
                          <td className="employee-name">{ticket.raisedBy}</td>
                          <td className="ticket-subject">{ticket.title}</td>
                          <td className="ticket-date">{formatDateShort(ticket.createdAt)}</td>
                          <td className="timeline-summary">
                            {ticket.statusHistory && ticket.statusHistory.length > 0 ? (
                              <div className="mini-timeline">
                                {ticket.statusHistory.slice(-3).map((history, index) => (
                                  <span key={index} className={`timeline-badge ${history.status.toLowerCase().replace(' ', '-')}`}>
                                    {history.status}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="no-timeline">No timeline</span>
                            )}
                          </td>
                          <td className="ticket-status">
                            {getStatusBadge(ticket.status)}
                          </td>
                          <td className="updated-by">{ticket.updatedBy || 'System'}</td>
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
                            <td colSpan="8">
                              <div className="expanded-content">
                                <h4>Ticket Details - #{ticket.ticketId}</h4>
                                
                                <div className="detail-grid">
                                  <div className="detail-item">
                                    <strong>Employee:</strong> {ticket.raisedBy}
                                  </div>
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
                                  <h5>Complete Status Timeline</h5>
                                  <div className="timeline">
                                    <div className="timeline-item">
                                      <div className="timeline-dot created"></div>
                                      <div className="timeline-content">
                                        <strong>Ticket Created</strong>
                                        <p>{formatDate(ticket.createdAt)}</p>
                                        <p className="timeline-updated-by">
                                          <strong>Created by:</strong> {ticket.raisedBy}
                                        </p>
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

export default AdminDashboard;
