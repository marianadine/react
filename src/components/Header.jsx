import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import logo from '../assets/logo.png';
import { User, Bell, X, Pin, Package, ClipboardList, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/header.css';
import '../styles/notifications.css';
import '../styles/profile.css';

const INITIAL_PROFILE = {
  firstName: 'Gianne Fate',
  lastName: 'Tugom',
  role: 'Supervisor',
  email: 'gianne@example.com',
};

const NOTIFICATION_TABS = ['All', 'Important', 'Inventory', 'Orders', 'Unread', 'Read'];

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Stock level warning',
    message: 'Low inventory detected for Item #B23. Reorder suggested within 24 hours.',
    category: 'Inventory',
    time: '2m ago',
    important: false,
    read: false,
  },
  {
    id: 2,
    title: 'Urgent order delay',
    message: 'Order #O1123 is blocked due to missing pallet labels. Review immediately.',
    category: 'Orders',
    time: '7m ago',
    important: true,
    read: false,
  },
  {
    id: 3,
    title: 'Quality check completed',
    message: 'Inspection passed for shipment #S452. Ready for transfer to storage.',
    category: 'Inventory',
    time: '12m ago',
    important: false,
    read: true,
  },
  {
    id: 4,
    title: 'New priority task',
    message: 'Update the receiving plan before the next inbound arrival.',
    category: 'Important',
    time: '18m ago',
    important: true,
    read: false,
  },
  {
    id: 5,
    title: 'Order shipped',
    message: 'Order #O1145 has left the warehouse and is en route.',
    category: 'Orders',
    time: '25m ago',
    important: false,
    read: true,
  },
];

const Header = () => {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [editMode, setEditMode] = useState(false);
  const [profileInfo, setProfileInfo] = useState(INITIAL_PROFILE);
  const [profileForm, setProfileForm] = useState(INITIAL_PROFILE);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  const closeConfirmModal = () => {
    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
  };

  const openConfirmModal = (title, message, onConfirm) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Important') return notif.category === 'Important';
    if (activeTab === 'Inventory') return notif.category === 'Inventory';
    if (activeTab === 'Orders') return notif.category === 'Orders';
    if (activeTab === 'Unread') return !notif.read;
    if (activeTab === 'Read') return notif.read;
    return true;
  });

  const unreadCount = notifications.filter((notif) => !notif.read).length;

  const resetModals = () => {
    setShowNotifications(false);
    setShowProfile(false);
    setShowLogin(false);
    setEditMode(false);
    setLoginError('');
  };

  const handleLoginSubmit = (event) => {
    event.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      setLoginError('Enter both email and password.');
      return;
    }

    if (!loginForm.email.includes('@')) {
      setLoginError('Please enter a valid email address.');
      return;
    }

    openConfirmModal('Login confirmation', 'Login with provided credentials?', () => {
      setIsLoggedIn(true);
      setShowLogin(false);
      setLoginForm({ email: '', password: '' });
      setLoginError('');
    });
    return;
  };

  const handleLogout = () => {
    openConfirmModal('Logout confirmation', 'Logout from your account?', () => {
      setIsLoggedIn(false);
      resetModals();
    });
  };

  const startEditProfile = () => {
    setProfileForm(profileInfo);
    setEditMode(true);
  };

  const handleProfileSave = () => {
    openConfirmModal('Save profile changes', 'Save changes to your profile?', () => {
      setProfileInfo(profileForm);
      setEditMode(false);
    });
  };

  const handleProfileCancel = () => {
    setProfileForm(profileInfo);
    setEditMode(false);
  };

  const updateProfileField = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <header className="main-header">
      <div className="header-brand">
        <img src={logo} alt="Logo" className="logo" />
        <span className="brand-name">ERP Dashboard</span>
      </div>

      <nav className="header-nav">
        <Link to="/" className={location.pathname === '/' ? 'nav-item active' : 'nav-item'}>
          Home
        </Link>
        <Link to="/inventory" className={location.pathname === '/inventory' ? 'nav-item active' : 'nav-item'}>
          Inventory
        </Link>
        <Link to="/orders" className={location.pathname === '/orders' ? 'nav-item active' : 'nav-item'}>
          Orders
        </Link>
      </nav>

      <div className="header-utils">
        {isLoggedIn ? (
          <>
            <button
              className="icon-btn"
              onClick={() => {
                setActiveTab('All');
                setShowNotifications(true);
                setShowProfile(false);
                setShowLogin(false);
              }}
            >
              <Bell size={22} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>
            <button
              className="icon-btn"
              onClick={() => {
                setShowProfile(true);
                setShowNotifications(false);
                setShowLogin(false);
              }}
            >
              <User size={22} />
            </button>
          </>
        ) : (
          <button
            className="login-btn"
            onClick={() => {
              setShowLogin(true);
              setShowNotifications(false);
              setShowProfile(false);
            }}
          >
            Login
          </button>
        )}
      </div>

      {showNotifications && isLoggedIn && createPortal(
        <div className="notif-overlay">
          <div className="notif-modal">
            <button className="close-btn" onClick={() => setShowNotifications(false)}>
              <X size={20} />
            </button>

            <div className="notif-header">
              <h2>Notifications</h2>
              <p>Stay up-to-date with your notifications!</p>
              <button className="mark-read" onClick={handleMarkAllRead}>
                Mark all as read
              </button>
            </div>

            <div className="notif-tabs">
              {NOTIFICATION_TABS.map((tab) => (
                <span
                  key={tab}
                  className={`tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => handleTabChange(tab)}
                >
                  {tab}
                </span>
              ))}
            </div>

            <div className="notif-list">
              {filteredNotifications.length === 0 ? (
                <div className="notif-empty">No notifications found.</div>
              ) : (
                filteredNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`notif-item ${notif.important ? 'important' : ''} ${notif.read ? 'read' : 'unread'}`}
                  >
                    <div className={`notif-icon-circle ${notif.important ? 'red' : notif.category === 'Inventory' ? 'black' : 'grey'}`}>
                      {notif.category === 'Orders' ? <Package size={18} color='#fff' /> : notif.category === 'Inventory' ? <Package size={18} color='#fff' /> : <Pin size={18} color='#fff' />}
                    </div>
                    <div className="notif-content">
                      <p className="notif-category">{notif.category}</p>
                      <p className="notif-title">{notif.title}</p>
                      <p className="notif-text">{notif.message}</p>
                    </div>
                    <span className="notif-time">{notif.time}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {showProfile && isLoggedIn && createPortal(
        <div className="notif-overlay">
          <div className="profile-modal">
            <button className="close-btn" onClick={() => setShowProfile(false)}>
              <X size={20} />
            </button>

            <div className="profile-content">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Gianne"
                alt="User Avatar"
                className="profile-avatar-large"
              />
              <h2 className="profile-name">
                {profileInfo.firstName} {profileInfo.lastName}
              </h2>
              <p className="profile-role">{profileInfo.role}</p>

              <div className="profile-details-grid">
                {editMode ? (
                  <>
                    <label className="profile-label">
                      <span>First Name</span>
                      <input
                        value={profileForm.firstName}
                        onChange={(e) => updateProfileField('firstName', e.target.value)}
                      />
                    </label>
                    <label className="profile-label">
                      <span>Last Name</span>
                      <input
                        value={profileForm.lastName}
                        onChange={(e) => updateProfileField('lastName', e.target.value)}
                      />
                    </label>
                    <label className="profile-label">
                      <span>Email</span>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => updateProfileField('email', e.target.value)}
                      />
                    </label>
                    <label className="profile-label">
                      <span>Role</span>
                      <input
                        value={profileForm.role}
                        onChange={(e) => updateProfileField('role', e.target.value)}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <div className="detail-row">
                      <span className="detail-label">First Name</span>
                      <span className="detail-value">{profileInfo.firstName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Last Name</span>
                      <span className="detail-value">{profileInfo.lastName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Email</span>
                      <span className="detail-value">{profileInfo.email}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Role</span>
                      <span className="detail-value">{profileInfo.role}</span>
                    </div>
                  </>
                )}
              </div>

              {editMode ? (
                <div className="profile-action-row">
                  <button className="save-details-btn" onClick={handleProfileSave}>
                    Save Changes
                  </button>
                  <button className="cancel-details-btn" onClick={handleProfileCancel}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button className="edit-details-btn" onClick={startEditProfile}>
                  Edit Details
                </button>
              )}

              <button className="logout-btn" onClick={handleLogout}>
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {showLogin && !isLoggedIn && createPortal(
        <div className="notif-overlay">
          <div className="login-modal">
            <button className="close-btn" onClick={() => setShowLogin(false)}>
              <X size={20} />
            </button>
            <div className="login-header">
              <h2>Login</h2>
              <p>Sign in to continue to your dashboard.</p>
            </div>
            <form className="login-form" onSubmit={handleLoginSubmit}>
              <label className="profile-label">
                <span>Email</span>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="name@example.com"
                />
              </label>
              <label className="profile-label">
                <span>Password</span>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter password"
                />
              </label>
              {loginError && <p className="login-error">{loginError}</p>}
              <div className="login-actions">
                <button type="submit" className="edit-details-btn">
                  Login
                </button>
                <button type="button" className="logout-btn" onClick={() => setShowLogin(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {confirmModal.isOpen && createPortal(
        <div className="notif-overlay">
          <div className="confirm-modal">
            <h3>{confirmModal.title}</h3>
            <p>{confirmModal.message}</p>
            <div className="confirm-actions">
              <button
                className="save-details-btn"
                onClick={() => {
                  confirmModal.onConfirm?.();
                  closeConfirmModal();
                }}
              >
                Confirm
              </button>
              <button className="cancel-details-btn" onClick={closeConfirmModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};

export default Header;
