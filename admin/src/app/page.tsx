/**
 * Orbit Admin Dashboard - Main Page
 * 
 * Analytics, user management, moderation, subscription tracking
 */

'use client';

import React, { useState, useEffect } from 'react';

interface DashboardStats {
  totalUsers: number;
  activeToday: number;
  premiumUsers: number;
  photosSent: number;
  revenue: number;
  avgStreak: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeToday: 0,
    premiumUsers: 0,
    photosSent: 0,
    revenue: 0,
    avgStreak: 0,
  });
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-100 p-6">
        <div className="mb-8">
          <h1 className="text-xl font-semibold tracking-tight">○ Orbit</h1>
          <p className="text-xs text-gray-400 mt-1">Admin Dashboard</p>
        </div>
        
        <nav className="space-y-1">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'users', label: 'Users', icon: '👥' },
            { id: 'content', label: 'Content', icon: '📸' },
            { id: 'subscriptions', label: 'Subscriptions', icon: '💳' },
            { id: 'moderation', label: 'Moderation', icon: '🛡️' },
            { id: 'notifications', label: 'Push Campaigns', icon: '🔔' },
            { id: 'reports', label: 'Reports', icon: '⚠️' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm flex items-center gap-3 transition-colors ${
                activeTab === item.id
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="ml-64 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'users' && 'User Management'}
              {activeTab === 'content' && 'Content Moderation'}
              {activeTab === 'subscriptions' && 'Subscription Analytics'}
              {activeTab === 'moderation' && 'Moderation Queue'}
              {activeTab === 'notifications' && 'Push Campaigns'}
              {activeTab === 'reports' && 'Reports'}
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Real-time metrics and management tools
            </p>
          </div>

          {/* Stats Grid */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-3 gap-4 mb-8">
                <StatCard
                  title="Total Users"
                  value={stats.totalUsers.toLocaleString()}
                  change="+12.5%"
                  icon="👥"
                />
                <StatCard
                  title="Active Today"
                  value={stats.activeToday.toLocaleString()}
                  change="+8.3%"
                  icon="⚡"
                />
                <StatCard
                  title="Premium Users"
                  value={stats.premiumUsers.toLocaleString()}
                  change="+22.1%"
                  icon="✨"
                />
                <StatCard
                  title="Photos Sent Today"
                  value={stats.photosSent.toLocaleString()}
                  change="+15.7%"
                  icon="📸"
                />
                <StatCard
                  title="Monthly Revenue"
                  value={`₹${stats.revenue.toLocaleString()}`}
                  change="+31.2%"
                  icon="💰"
                />
                <StatCard
                  title="Avg Streak"
                  value={stats.avgStreak.toFixed(1)}
                  change="+5.4%"
                  icon="🔥"
                />
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-medium mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {[
                    { text: 'New user signed up', time: '2m ago', type: 'user' },
                    { text: 'Premium subscription purchased', time: '5m ago', type: 'payment' },
                    { text: 'Content flagged for review', time: '12m ago', type: 'moderation' },
                    { text: 'New couple mode activated', time: '18m ago', type: 'user' },
                    { text: 'Push campaign sent to 5.2K users', time: '1h ago', type: 'notification' },
                  ].map((activity, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-700">{activity.text}</span>
                      <span className="text-xs text-gray-400">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* User Management */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <input
                  type="text"
                  placeholder="Search users..."
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:border-gray-400"
                />
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                  <option>All Users</option>
                  <option>Premium</option>
                  <option>Free</option>
                  <option>Blocked</option>
                </select>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-400 border-b">
                    <th className="pb-3 font-medium">User</th>
                    <th className="pb-3 font-medium">Plan</th>
                    <th className="pb-3 font-medium">Friends</th>
                    <th className="pb-3 font-medium">Streak</th>
                    <th className="pb-3 font-medium">Joined</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  <tr className="border-b border-gray-50">
                    <td className="py-3">Sample User</td>
                    <td className="py-3"><span className="px-2 py-0.5 bg-purple-50 text-purple-600 rounded text-xs">Premium</span></td>
                    <td className="py-3">8</td>
                    <td className="py-3">🔥 23</td>
                    <td className="py-3 text-gray-400">2 days ago</td>
                    <td className="py-3">
                      <button className="text-xs text-gray-500 hover:text-gray-900">View</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Push Campaigns */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-medium mb-4">Create Campaign</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Notification title"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-400"
                  />
                  <textarea
                    placeholder="Notification body (use emotional, Gen-Z copy)"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm h-24 resize-none focus:outline-none focus:border-gray-400"
                  />
                  <div className="flex gap-3">
                    <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                      <option>All Users</option>
                      <option>Premium Only</option>
                      <option>Free Users</option>
                      <option>Inactive (3+ days)</option>
                      <option>Couples</option>
                    </select>
                    <button className="px-6 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium">
                      Send Campaign
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, change, icon }: {
  title: string;
  value: string;
  change: string;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{title}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-semibold">{value}</span>
        <span className="text-xs text-green-500 mb-1">{change}</span>
      </div>
    </div>
  );
}
