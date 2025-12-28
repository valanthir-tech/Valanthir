/**
 * ManageRestro PWA - Mobile-Optimized Layout Example
 * 
 * This is a reference implementation showing how to transform
 * the desktop ManageRestro dashboard into a mobile-first PWA experience.
 * 
 * Copy this structure to your actual ManageRestro pages.
 */

import React, { useState, useEffect } from 'react';
import { Home, ClipboardList, Menu as MenuIcon, Users, Settings } from 'lucide-react';

// Mobile Bottom Navigation Component
export const BottomNavigation = ({ activePage, onNavigate }: { activePage: string; onNavigate: (page: string) => void }) => {
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'orders', icon: ClipboardList, label: 'Orders', badge: 3 },
    { id: 'menu', icon: MenuIcon, label: 'Menu' },
    { id: 'customers', icon: Users, label: 'Customers' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onNavigate(item.id)}
          className={`bottom-nav-item ${activePage === item.id ? 'active' : ''}`}
        >
          <div className="icon">
            <item.icon size={24} />
            {item.badge && <span className="badge">{item.badge}</span>}
          </div>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

// Mobile Header with Hamburger Menu
export const MobileHeader = ({ onMenuToggle }: { onMenuToggle: () => void }) => {
  return (
    <header className="mobile-header">
      <button className="menu-button" onClick={onMenuToggle} aria-label="Open menu">
        ☰
      </button>
      <div className="header-title">
        <span className="restaurant-name">TestRestro</span>
        <span className="subtitle">Premium</span>
      </div>
      <button className="notification-button" aria-label="Notifications">
        🔔
        <span className="badge">5</span>
      </button>
    </header>
  );
};

// Improved Stats Cards for Mobile
export const StatsGrid = () => {
  const stats = [
    { 
      label: 'Sales', 
      value: 'Rs. 0', 
      change: '+13.3%', 
      trend: 'up', 
      icon: '📱',
      color: '#3b82f6' 
    },
    { 
      label: 'Purchases', 
      value: 'Rs. 8,450', 
      change: '+5.2%', 
      trend: 'up', 
      icon: '🛒',
      color: '#ef4444' 
    },
    { 
      label: 'Income', 
      value: 'Rs. 7,700', 
      change: '+18.7%', 
      trend: 'up', 
      icon: '💰',
      color: '#10b981' 
    },
    { 
      label: 'Expenses', 
      value: 'Rs. 3,200', 
      change: '-2.5%', 
      trend: 'down', 
      icon: '💳',
      color: '#f59e0b' 
    },
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat, index) => (
        <div 
          key={index} 
          className="stat-card"
          style={{ 
            background: `linear-gradient(135deg, ${stat.color}15, ${stat.color}05)`,
            borderLeft: `4px solid ${stat.color}`
          }}
        >
          <div className="icon" style={{ fontSize: '32px' }}>{stat.icon}</div>
          <div className="label">{stat.label}</div>
          <div className="value" style={{ color: stat.color }}>{stat.value}</div>
          <div className={`change ${stat.trend}`}>
            {stat.trend === 'up' ? '↗' : '↘'} {stat.change}
          </div>
        </div>
      ))}
    </div>
  );
};

// Quick Actions Grid
export const QuickActions = () => {
  const actions = [
    { id: 'new-order', icon: '➕', label: 'New Order', color: '#10b981' },
    { id: 'kot', icon: '🍳', label: 'KOT', color: '#f59e0b' },
    { id: 'tables', icon: '🪑', label: 'Tables', color: '#3b82f6' },
    { id: 'menu', icon: '📋', label: 'Menu', color: '#8b5cf6' },
    { id: 'inventory', icon: '📦', label: 'Inventory', color: '#ec4899' },
    { id: 'reports', icon: '📊', label: 'Reports', color: '#06b6d4' },
  ];

  return (
    <div className="quick-actions">
      {actions.map((action) => (
        <a
          key={action.id}
          href={`#${action.id}`}
          className="quick-action"
          style={{ borderTop: `3px solid ${action.color}` }}
        >
          <span className="icon">{action.icon}</span>
          <span className="label">{action.label}</span>
        </a>
      ))}
    </div>
  );
};

// Offline Banner Component
export const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="offline-banner">
      ⚠️ You're offline. Changes will sync when connection is restored.
    </div>
  );
};

// PWA Install Prompt Component
export const PWAInstallPrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('PWA installed');
    }
    
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  if (!showPrompt) return null;

  return (
    <div className="pwa-install-prompt">
      <div className="content">
        <div className="icon">🍽️</div>
        <div className="text">
          <div className="title">Install ManageRestro</div>
          <div className="description">Access faster, work offline, get notifications</div>
        </div>
      </div>
      <div className="buttons">
        <button className="install-btn" onClick={handleInstall}>
          Install
        </button>
        <button className="dismiss-btn" onClick={handleDismiss}>
          Later
        </button>
      </div>
    </div>
  );
};

// Pull to Refresh Component
export const PullToRefresh = ({ onRefresh }: { onRefresh: () => Promise<void> }) => {
  const [isPulling, setIsPulling] = useState(false);
  const [startY, setStartY] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      setStartY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startY === 0) return;

    const currentY = e.touches[0].clientY;
    const diff = currentY - startY;

    if (diff > 80) {
      setIsPulling(true);
    }
  };

  const handleTouchEnd = async () => {
    if (isPulling) {
      await onRefresh();
      setIsPulling(false);
    }
    setStartY(0);
  };

  return (
    <div
      className={`pull-to-refresh ${isPulling ? 'pulling' : ''}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {isPulling && <div className="spinner">🔄</div>}
    </div>
  );
};

// Main Mobile Layout Component
export const MobileLayout = ({ children }: { children: React.ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');

  const handleRefresh = async () => {
    // Simulate data refresh
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Data refreshed');
  };

  return (
    <>
      <OfflineBanner />
      <MobileHeader onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <PullToRefresh onRefresh={handleRefresh} />
      
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay show" 
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Your existing sidebar content */}
      </aside>
      
      {/* Main Content */}
      <main className="main-content safe-top safe-bottom">
        <StatsGrid />
        <QuickActions />
        {children}
      </main>
      
      {/* Bottom Navigation */}
      <BottomNavigation 
        activePage={activePage} 
        onNavigate={(page) => {
          setActivePage(page);
          setSidebarOpen(false);
        }} 
      />
      
      {/* Install Prompt */}
      <PWAInstallPrompt />
    </>
  );
};

// Usage Example in your Dashboard.tsx
export default function Dashboard() {
  return (
    <MobileLayout>
      {/* Your dashboard content */}
      <div className="content-section">
        <h2>Today's Orders</h2>
        {/* Orders list */}
      </div>
      
      <div className="content-section">
        <h2>Recent Activity</h2>
        {/* Activity feed */}
      </div>
    </MobileLayout>
  );
}

/**
 * INTEGRATION STEPS:
 * 
 * 1. Import mobile-styles.css in your main CSS:
 *    @import './pwa/managerestro/mobile-styles.css';
 * 
 * 2. Replace your current layout with MobileLayout:
 *    <MobileLayout>
 *      <YourContent />
 *    </MobileLayout>
 * 
 * 3. Test on mobile:
 *    npm run dev -- --host
 *    Access from phone: http://192.168.x.x:5173
 * 
 * 4. Add to existing Dashboard.tsx:
 *    - Import components from this file
 *    - Wrap content in MobileLayout
 *    - Replace sidebar toggle logic
 *    - Add bottom navigation state
 */
