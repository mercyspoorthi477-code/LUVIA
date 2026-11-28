import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  Trash2,
  Calendar,
  Sparkles,
  Heart,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [preferences, setPreferences] = useState({
    periodAlerts: true,
    ovulationAlerts: true,
    pillReminders: true,
    caregiverAlerts: true,
  });

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError('');
      const userId = user?._id || user?.id;

      if (!userId) {
        setLoading(false);
        return;
      }

      const res = await api.get(`/notification/user/${userId}`);
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch notifications error:', err);
      setError(err.response?.data?.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      const userId = user?._id || user?.id;
      if (!userId) return;

      await api.put(`/notification/read-all/${userId}`);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Mark all read error:', err);
      alert(err.response?.data?.message || 'Failed to mark notifications as read.');
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await api.put(`/notification/read/${id}`);
      setNotifications((prev) =>
        prev.map((n) => ((n._id === id || n.id === id) ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Mark single read error:', err);
    }
  };

  const handleClearNotif = async (id) => {
    try {
      await api.delete(`/notification/delete/${id}`);
      setNotifications((prev) => prev.filter((n) => (n._id !== id && n.id !== id)));
    } catch (err) {
      console.error('Delete notification error:', err);
      alert(err.response?.data?.message || 'Failed to delete notification.');
    }
  };

  const togglePref = (key) => {
    setPreferences({ ...preferences, [key]: !preferences[key] });
  };

  const getTypeConfig = (type) => {
    switch (type) {
      case 'period':
        return { icon: Calendar, color: 'text-[#B794F4]', category: 'Period Reminders' };
      case 'mood':
        return { icon: Heart, color: 'text-[#67E8F9]', category: 'Mood Reminders' };
      case 'health':
        return { icon: Sparkles, color: 'text-[#67E8F9]', category: 'Health Reminders' };
      case 'emergency':
        return { icon: ShieldCheck, color: 'text-[#F9A8D4]', category: 'Emergency Alerts' };
      default:
        return { icon: Bell, color: 'text-[#B794F4]', category: 'General Reminders' };
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return 'Recently';
    const dt = new Date(dateStr);
    const diffMs = Date.now() - dt.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 5) return 'Just now';
    if (diffMins < 60) return `${diffMins} mins ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffDays === 1) return 'Yesterday';
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen text-white pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#B794F4] uppercase tracking-widest">
            <Bell className="w-3.5 h-3.5" />
            <span>Lunar Notification Center</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-1 flex items-center gap-3">
            <span>Reminders & Alerts</span>
            {unreadCount > 0 && (
              <span className="text-xs bg-[#B794F4] text-[#090B1A] font-extrabold px-3 py-1 rounded-full">
                {unreadCount} New
              </span>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1">
            Stay aligned with timely cycle notifications, health nudges, and caregiver activity.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="glass"
            size="sm"
            icon={CheckCheck}
            onClick={handleMarkAllRead}
          >
            Mark All As Read
          </Button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Notification Feed */}
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <GlassCard accent="lunar" className="p-12 text-center space-y-3">
              <span className="text-4xl block animate-pulse">🌙</span>
              <p className="text-xs text-[#CBD5E1]">Aligning your notifications...</p>
            </GlassCard>
          ) : notifications.length === 0 ? (
            <GlassCard accent="lunar" className="p-12 text-center space-y-3">
              <span className="text-4xl block">🌙</span>
              <h3 className="font-display text-xl font-bold text-white">All Clear!</h3>
              <p className="text-xs text-[#CBD5E1]">You have no active notifications right now.</p>
            </GlassCard>
          ) : (
            notifications.map((notif) => {
              const notifId = notif._id || notif.id;
              const config = getTypeConfig(notif.type);
              const Icon = config.icon;
              const isRead = notif.isRead ?? notif.read ?? false;

              return (
                <GlassCard
                  key={notifId}
                  accent={isRead ? 'none' : 'lunar'}
                  className={`p-5 flex items-start justify-between gap-4 transition-all ${
                    !isRead ? 'bg-white/[0.12] border-[#B794F4]/40 cursor-pointer' : ''
                  }`}
                  onClick={() => !isRead && handleMarkSingleRead(notifId)}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-2xl bg-white/10 ${config.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-display text-base font-bold text-white">
                          {notif.title}
                        </h4>
                        {!isRead && (
                          <span className="w-2 h-2 rounded-full bg-[#67E8F9] animate-pulse" />
                        )}
                      </div>

                      <p className="text-xs text-[#CBD5E1] leading-relaxed">
                        {notif.message}
                      </p>

                      <div className="flex items-center gap-3 text-[10px] text-slate-400 pt-1">
                        <span>{config.category}</span>
                        <span>•</span>
                        <span>{formatTime(notif.createdAt || notif.time)}</span>
                        {!isRead && (
                          <span className="text-[10px] text-[#67E8F9] font-medium">Click to mark read</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClearNotif(notifId);
                    }}
                    className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-400 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </GlassCard>
              );
            })
          )}
        </div>

        {/* Right Sidebar: Notification Preferences */}
        <div className="lg:col-span-4 space-y-6">
          <GlassCard accent="rose" className="p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-white">
              Notification Preferences
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Period Start Alerts</span>
                  <span className="text-[10px] text-[#CBD5E1]">Remind 3 days before expected date</span>
                </div>
                <button onClick={() => togglePref('periodAlerts')} className="text-[#B794F4]">
                  {preferences.periodAlerts ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7 text-slate-500" />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Ovulation Peak Alert</span>
                  <span className="text-[10px] text-[#CBD5E1]">Alert on peak fertile days</span>
                </div>
                <button onClick={() => togglePref('ovulationAlerts')} className="text-[#67E8F9]">
                  {preferences.ovulationAlerts ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7 text-slate-500" />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Wellness & Hydration Nudges</span>
                  <span className="text-[10px] text-[#CBD5E1]">Daily phase diet & fluid prompts</span>
                </div>
                <button onClick={() => togglePref('pillReminders')} className="text-[#F9A8D4]">
                  {preferences.pillReminders ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7 text-slate-500" />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Caregiver Activity Alerts</span>
                  <span className="text-[10px] text-[#CBD5E1]">Notify when partner/doctor views summary</span>
                </div>
                <button onClick={() => togglePref('caregiverAlerts')} className="text-[#B794F4]">
                  {preferences.caregiverAlerts ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7 text-slate-500" />}
                </button>
              </div>
            </div>
          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default Notifications;
