// App.js - Updated version with styled, responsive menu buttons

import React, { useState, useEffect } from 'react';
import './App.css';

// Import Chart.js components
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Login/Signup Component
const LoginSignup = ({ onLogin, onSignup }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      // Simple validation for login
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
      onLogin(email, password);
    } else {
      // Validation for signup
      if (!username || !email || !password || !confirmPassword) {
        setError('Please fill in all fields');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      onSignup(username, email, password);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>{isLogin ? 'Login' : 'Sign Up'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}
          <button type="submit">{isLogin ? 'Login' : 'Sign Up'}</button>
        </form>
        <p className="toggle-auth" onClick={() => {
          setIsLogin(!isLogin);
          setError('');
        }}>
          {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
        </p>
      </div>
      <footer className="login-footer">
        <p>Job application Tracker by TB/SD/00030</p>
      </footer>
    </div>
  );
};

// Main Dashboard Component
const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState({
    title: '',
    company: '',
    description: '',
    salaryRange: '',
    status: 'Applied'
  });
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  // Load entries from localStorage on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('trackingEntries');
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  // Save entries to localStorage when they change
  useEffect(() => {
    localStorage.setItem('trackingEntries', JSON.stringify(entries));
  }, [entries]);

  const handleAddEntry = () => {
    if (newEntry.title.trim() === '' || newEntry.company.trim() === '') return;
    
    const entry = {
      id: Date.now(),
      title: newEntry.title,
      company: newEntry.company,
      description: newEntry.description,
      salaryRange: newEntry.salaryRange,
      status: newEntry.status,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    if (editingEntry) {
      // Update existing entry
      setEntries(entries.map(entry => 
        entry.id === editingEntry.id ? {...entry, ...newEntry} : entry
      ));
      setEditingEntry(null);
    } else {
      // Add new entry
      setEntries([entry, ...entries]);
    }
    
    setNewEntry({
      title: '',
      company: '',
      description: '',
      salaryRange: '',
      status: 'Applied'
    });
    setShowForm(false);
    // Return to dashboard tab after saving
    setActiveTab(0);
  };

  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setNewEntry({
      title: entry.title,
      company: entry.company,
      description: entry.description,
      salaryRange: entry.salaryRange,
      status: entry.status
    });
    setShowForm(true);
    // Navigate to dashboard tab when editing
    setActiveTab(0);
  };

  const handleUpdateStatus = (id, newStatus) => {
    setEntries(entries.map(entry => 
      entry.id === id ? {...entry, status: newStatus} : entry
    ));
  };

  const handleDeleteEntry = (id) => {
    setEntries(entries.filter(entry => entry.id !== id));
  };

  // Generate chart data
  const getStatusChartData = () => {
    const statusCounts = {
      Applied: 0,
      Interviewed: 0,
      Offered: 0,
      Rejected: 0
    };
    
    entries.forEach(entry => {
      statusCounts[entry.status]++;
    });
    
    return {
      labels: ['Applied', 'Interviewed', 'Offered', 'Rejected'],
      datasets: [{
        label: 'Job Applications by Status',
        data: [
          statusCounts.Applied,
          statusCounts.Interviewed,
          statusCounts.Offered,
          statusCounts.Rejected
        ],
        backgroundColor: [
          '#f39c12',
          '#3498db',
          '#2ecc71',
          '#e74c3c'
        ],
        borderColor: [
          '#e67e22',
          '#2980b9',
          '#27ae60',
          '#c0392b'
        ],
        borderWidth: 1
      }]
    };
  };

  const getTimelineChartData = () => {
    // Group entries by date
    const entriesByDate = {};
    entries.forEach(entry => {
      const date = entry.date;
      if (!entriesByDate[date]) {
        entriesByDate[date] = { total: 0, applied: 0, interviewed: 0, offered: 0, rejected: 0 };
      }
      entriesByDate[date].total++;
      entriesByDate[date][entry.status]++;
    });
    
    const dates = Object.keys(entriesByDate).sort();
    const appliedData = dates.map(date => entriesByDate[date].applied);
    const interviewedData = dates.map(date => entriesByDate[date].interviewed);
    const offeredData = dates.map(date => entriesByDate[date].offered);
    const rejectedData = dates.map(date => entriesByDate[date].rejected);
    
    return {
      labels: dates,
      datasets: [
        {
          label: 'Applied',
           appliedData,
          backgroundColor: '#f39c12',
          borderColor: '#e67e22',
          borderWidth: 1
        },
        {
          label: 'Interviewed',
           interviewedData,
          backgroundColor: '#3498db',
          borderColor: '#2980b9',
          borderWidth: 1
        },
        {
          label: 'Offered',
           offeredData,
          backgroundColor: '#2ecc71',
          borderColor: '#27ae60',
          borderWidth: 1
        },
        {
          label: 'Rejected',
           rejectedData,
          backgroundColor: '#e74c3c',
          borderColor: '#c0392b',
          borderWidth: 1
        }
      ]
    };
  };

  const getSuccessRateChartData = () => {
  const totalApplications = entries.length;
  const successfulApplications = entries.filter(e => e.status === 'Offered').length;
  const unsuccessfulApplications = totalApplications - successfulApplications;
  
  return {
    labels: ['Successful (Offered)', 'Unsuccessful'],
    datasets: [{
      label: 'Application Success Rate',
      data: [successfulApplications, unsuccessfulApplications],  // ← Fixed: added 'data:' property
      backgroundColor: ['#2ecc71', '#e74c3c'],
      borderColor: ['#27ae60', '#c0392b'],
      borderWidth: 1
    }]
  };
};

  const tabs = [
    { name: 'Dashboard', icon: '📊', key: 'dashboard' },
    { name: 'Entries', icon: '📝', key: 'entries' },
    { name: 'Analytics', icon: '📈', key: 'analytics' },
    { name: 'Settings', icon: '⚙️', key: 'settings' },
    { name: 'Profile', icon: '👤', key: 'profile' }
  ];

  return (
    <div className="dashboard">
      <header className="app-header">
        <h1>Job Application Tracker</h1>
        <div className="user-info">
          <span>Welcome, {user.username}</span>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <nav className="tab-navigation">
        <div className="tabs-container">
          {tabs.map((tab, index) => (
            <button
              key={index}
              className={`tab-button ${activeTab === index ? 'active' : ''}`}
              onClick={() => setActiveTab(index)}
            >
              <div className="tab-icon">{tab.icon}</div>
              <div className="tab-label">{tab.name}</div>
            </button>
          ))}
        </div>
      </nav>

      <main className="content-area">
        {/* Dashboard Content */}
        {activeTab === 0 && (
          <div className="tab-content">
            <h2>Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Applications</h3>
                <p>{entries.length}</p>
              </div>
              <div className="stat-card">
                <h3>Applied</h3>
                <p>{entries.filter(e => e.status === 'Applied').length}</p>
              </div>
              <div className="stat-card">
                <h3>Interviewed</h3>
                <p>{entries.filter(e => e.status === 'Interviewed').length}</p>
              </div>
              <div className="stat-card">
                <h3>Offered</h3>
                <p>{entries.filter(e => e.status === 'Offered').length}</p>
              </div>
              <div className="stat-card">
                <h3>Rejected</h3>
                <p>{entries.filter(e => e.status === 'Rejected').length}</p>
              </div>
            </div>
            <div className="welcome-message">
              <p>Welcome back, {user.username}! You have {entries.length} job applications tracked.</p>
              <button 
                className="add-entry-btn" 
                onClick={() => {
                  setEditingEntry(null);
                  setNewEntry({
                    title: '',
                    company: '',
                    description: '',
                    salaryRange: '',
                    status: 'Applied'
                  });
                  setShowForm(!showForm);
                }}
              >
                {showForm ? 'Cancel' : '+ Add New Application'}
              </button>
            </div>
            
            {showForm && (
              <div className="entry-form">
                <h3>{editingEntry ? 'Edit Application' : 'Add New Application'}</h3>
                <input
                  type="text"
                  placeholder="Job Title"
                  value={newEntry.title}
                  onChange={(e) => setNewEntry({...newEntry, title: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Company Name"
                  value={newEntry.company}
                  onChange={(e) => setNewEntry({...newEntry, company: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Salary Range (e.g., $70K-$90K)"
                  value={newEntry.salaryRange}
                  onChange={(e) => setNewEntry({...newEntry, salaryRange: e.target.value})}
                />
                <select
                  value={newEntry.status}
                  onChange={(e) => setNewEntry({...newEntry, status: e.target.value})}
                >
                  <option value="Applied">Applied</option>
                  <option value="Interviewed">Interviewed</option>
                  <option value="Offered">Offered</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <textarea
                  placeholder="Description or Notes"
                  value={newEntry.description}
                  onChange={(e) => setNewEntry({...newEntry, description: e.target.value})}
                />
                <button onClick={handleAddEntry}>
                  {editingEntry ? 'Update Application' : 'Save Application'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Entries Content */}
        {activeTab === 1 && (
          <div className="tab-content">
            <h2>Your Job Applications</h2>
            <div className="entries-list">
              {entries.length === 0 ? (
                <p>No applications yet. Start by adding your first application!</p>
              ) : (
                entries.map(entry => (
                  <div key={entry.id} className="entry-item">
                    <div className="entry-header">
                      <div className="job-title">
                        <h3>{entry.title}</h3>
                        <span className="company">{entry.company}</span>
                      </div>
                      <div className="status-actions">
                        <select
                          value={entry.status}
                          onChange={(e) => handleUpdateStatus(entry.id, e.target.value)}
                          className={`status-select ${entry.status.toLowerCase()}`}
                        >
                          <option value="Applied">Applied</option>
                          <option value="Interviewed">Interviewed</option>
                          <option value="Offered">Offered</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                        <button 
                          className="edit-btn" 
                          onClick={() => handleEditEntry(entry)}
                        >
                          Edit
                        </button>
                        <button 
                          className="delete-btn" 
                          onClick={() => handleDeleteEntry(entry.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="entry-details">
                      <div className="salary-range">
                        <strong>Salary:</strong> {entry.salaryRange || 'Not specified'}
                      </div>
                      <p className="entry-description">{entry.description}</p>
                    </div>
                    <div className="entry-meta">
                      <span>Added: {entry.date} at {entry.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Analytics Content */}
        {activeTab === 2 && (
          <div className="tab-content">
            <h2>Analytics & Insights</h2>
            <div className="analytics-section">
              {entries.length > 0 ? (
                <>
                  <div className="chart-container">
                    <h3>Applications by Status</h3>
                    <Bar 
                      data={getStatusChartData()} 
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'top',
                          },
                          title: {
                            display: true,
                            text: 'Distribution of Job Applications by Status'
                          }
                        }
                      }}
                    />
                  </div>
                  
                  <div className="chart-container">
                    <h3>Applications Over Time</h3>
                    <Line 
                      data={getTimelineChartData()} 
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'top',
                          },
                          title: {
                            display: true,
                            text: 'Job Applications Timeline'
                          }
                        },
                        scales: {
                          y: {
                            beginAtZero: true
                          }
                        }
                      }}
                    />
                  </div>
                  
                  <div className="chart-container">
                    <h3>Success Rate</h3>
                    <Pie 
                      data={getSuccessRateChartData()} 
                      options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'top',
                          },
                          title: {
                            display: true,
                            text: 'Application Success Rate'
                          }
                        }
                      }}
                    />
                  </div>
                  
                  <div className="insights">
                    <h3>Key Insights</h3>
                    <ul>
                      <li>Success rate: {entries.length > 0 ? Math.round((entries.filter(e => e.status === 'Offered').length / entries.length) * 100) : 0}%</li>
                      <li>Average applications per week: {entries.length > 0 ? Math.round(entries.length / 4) : 0}</li>
                      <li>Most common status: {entries.length > 0 ? 
                        Object.entries(
                          entries.reduce((acc, e) => {
                            acc[e.status] = (acc[e.status] || 0) + 1;
                            return acc;
                          }, {})
                        ).sort((a, b) => b[1] - a[1])[0][0] : 'N/A'}</li>
                      <li>Time to offer: {entries.length > 0 ? 
                        "Calculate based on date ranges" : 'N/A'}</li>
                    </ul>
                  </div>
                </>
              ) : (
                <div className="no-data-message">
                  <p>No data available yet. Add some job applications to see analytics!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings Content */}
        {activeTab === 3 && (
          <div className="tab-content">
            <h2>Settings</h2>
            <div className="settings-section">
              <div className="setting-group">
                <h3>Account Settings</h3>
                <label>Change Username:</label>
                <input type="text" defaultValue={user.username} />
                <label>Change Email:</label>
                <input type="email" defaultValue={user.email} />
                <label>Change Password:</label>
                <input type="password" placeholder="New password" />
                <input type="password" placeholder="Confirm new password" />
                <button>Update Account</button>
              </div>
              
              <div className="setting-group">
                <h3>Privacy & Security</h3>
                <label>
                  <input type="checkbox" defaultChecked /> Enable two-factor authentication
                </label>
                <label>
                  <input type="checkbox" /> Allow notifications
                </label>
                <button>Save Preferences</button>
              </div>
            </div>
          </div>
        )}

        {/* Profile Content */}
        {activeTab === 4 && (
          <div className="tab-content">
            <h2>User Profile</h2>
            <div className="profile-section">
              <div className="profile-header">
                <div className="avatar">👤</div>
                <div className="profile-info">
                  <h3>{user.username}</h3>
                  <p>Member since: {new Date().toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="profile-details">
                <h3>Profile Information</h3>
                <div className="profile-field">
                  <label>Username:</label>
                  <span>{user.username}</span>
                </div>
                <div className="profile-field">
                  <label>Email:</label>
                  <span>{user.email}</span>
                </div>
                <div className="profile-field">
                  <label>Member Since:</label>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
                <div className="profile-field">
                  <label>Total Applications:</label>
                  <span>{entries.length}</span>
                </div>
                <div className="profile-field">
                  <label>Successful Applications:</label>
                  <span>{entries.filter(e => e.status === 'Offered').length}</span>
                </div>
                <button>Edit Profile</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// Main App Component
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);

  // Load users from localStorage on mount
  useEffect(() => {
    const savedUsers = localStorage.getItem('users');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }
  }, []);

  // Save users to localStorage when they change
  useEffect(() => {
    localStorage.setItem('users', JSON.stringify(users));
  }, [users]);

  const handleLogin = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setIsLoggedIn(true);
      setCurrentUser(user);
    } else {
      alert('Invalid credentials');
    }
  };

  const handleSignup = (username, email, password) => {
    if (users.some(u => u.email === email)) {
      alert('User already exists');
      return;
    }
    
    const newUser = { username, email, password };
    setUsers([...users, newUser]);
    setIsLoggedIn(true);
    setCurrentUser(newUser);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  return (
    <div className="App">
      {!isLoggedIn ? (
        <LoginSignup onLogin={handleLogin} onSignup={handleSignup} />
      ) : (
        <Dashboard user={currentUser} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;