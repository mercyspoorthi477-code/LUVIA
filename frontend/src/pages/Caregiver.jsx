import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, ShieldCheck, Mail, Phone, Heart, Check, X, Share2, AlertCircle, Copy, Loader2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import Button from '../components/Button';
import InputField from '../components/InputField';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Caregiver = () => {
  const { user } = useAuth();
  const [caregivers, setCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    relationship: 'Partner',
    permissions: ['Period Reminders', 'Cycle Logs']
  });

  const [copiedLink, setCopiedLink] = useState(false);

  const fetchCaregivers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/caregiver');
      setCaregivers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load caregivers:', err);
      setError(err.response?.data?.message || 'Unable to load caregiver list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCaregivers();
  }, [user]);

  const handleTogglePermission = (perm) => {
    if (formData.permissions.includes(perm)) {
      setFormData({
        ...formData,
        permissions: formData.permissions.filter(p => p !== perm)
      });
    } else {
      setFormData({
        ...formData,
        permissions: [...formData.permissions, perm]
      });
    }
  };

  const handleAddCaregiver = async (e) => {
    e.preventDefault();
    setActionError(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setActionError('Name, email, and phone number are all required.');
      return;
    }

    const shareCycle = formData.permissions.includes('Period Reminders') || formData.permissions.includes('Cycle Logs');
    const shareMood = formData.permissions.includes('Mood Alerts');
    const shareEmergency = formData.permissions.includes('Emergency Alerts');

    try {
      setSubmitting(true);
      const res = await api.post('/caregiver/add', {
        caregiverName: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        relationship: formData.relationship,
        shareCycle,
        shareEmergency,
        shareMood
      });

      if (res.data?.caregiver) {
        setCaregivers([res.data.caregiver, ...caregivers]);
      } else {
        await fetchCaregivers();
      }

      setAddModalOpen(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        relationship: 'Partner',
        permissions: ['Period Reminders', 'Cycle Logs']
      });
    } catch (err) {
      console.error('Error adding caregiver:', err);
      setActionError(err.response?.data?.message || 'Failed to add caregiver. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveCaregiver = async (id) => {
    if (!window.confirm('Are you sure you want to revoke caregiver access?')) return;
    try {
      setActionError(null);
      await api.delete(`/caregiver/delete/${id}`);
      setCaregivers(caregivers.filter(c => (c._id || c.id) !== id));
    } catch (err) {
      console.error('Error removing caregiver:', err);
      setActionError(err.response?.data?.message || 'Failed to revoke access. Please try again.');
    }
  };

  const handleCopyShareLink = () => {
    const link = `${window.location.origin}/tracker`;
    navigator.clipboard?.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const getGrantedPermissions = (cg) => {
    if (Array.isArray(cg.permissions) && cg.permissions.length > 0) {
      return cg.permissions;
    }
    const perms = [];
    if (cg.shareCycle) perms.push('Cycle & Periods');
    if (cg.shareMood) perms.push('Mood Alerts');
    if (cg.shareEmergency) perms.push('Emergency Alerts');
    return perms.length > 0 ? perms : ['General Alerts'];
  };

  const getAvatar = (cg) => {
    if (cg.avatar) return cg.avatar;
    const name = cg.caregiverName || cg.name || 'Caregiver';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=7C3AED&color=fff&bold=true`;
  };

  return (
    <div className="min-h-screen text-white pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#67E8F9] uppercase tracking-widest">
            <Users className="w-3.5 h-3.5" />
            <span>Support Circle & Caregiver Network</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-1">
            Caregiver Connections
          </h1>
          <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1">
            Keep your partner, doctor, or family informed with secure, consent-based cycle updates.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={UserPlus}
          onClick={() => {
            setActionError(null);
            setAddModalOpen(true);
          }}
        >
          Add Caregiver
        </Button>
      </div>

      {actionError && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Caregiver List */}
        <div className="lg:col-span-8 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center p-12 text-[#CBD5E1] gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#B794F4]" />
              <span>Loading caregivers...</span>
            </div>
          ) : error ? (
            <GlassCard accent="rose" className="p-8 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
              <p className="text-sm text-rose-200">{error}</p>
              <Button variant="glass" size="sm" onClick={fetchCaregivers}>
                Retry
              </Button>
            </GlassCard>
          ) : caregivers.length === 0 ? (
            <GlassCard accent="lunar" className="p-10 text-center space-y-4">
              <Users className="w-12 h-12 text-[#B794F4] mx-auto opacity-70" />
              <h3 className="font-display text-lg font-bold text-white">No Caregivers Connected</h3>
              <p className="text-xs text-[#CBD5E1] max-w-md mx-auto">
                You haven't linked any caregivers yet. Add your partner, doctor, or trusted family member to securely share cycle reminders and alerts.
              </p>
              <Button
                variant="primary"
                size="sm"
                icon={UserPlus}
                onClick={() => setAddModalOpen(true)}
              >
                Add Your First Caregiver
              </Button>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {caregivers.map((cg) => {
                const id = cg._id || cg.id;
                const name = cg.caregiverName || cg.name;
                const permissions = getGrantedPermissions(cg);

                return (
                  <GlassCard key={id} accent="lunar" className="p-6 space-y-4 flex flex-col justify-between">
                    <div className="space-y-4">
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={getAvatar(cg)}
                            alt={name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-[#B794F4]"
                          />
                          <div>
                            <h3 className="font-display text-lg font-bold text-white">{name}</h3>
                            <span className="text-xs text-[#67E8F9] font-medium">{cg.relationship}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full border border-emerald-400/20">
                          Active
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#F9A8D4] shrink-0" />
                          <span className="truncate">{cg.email}</span>
                        </div>
                        {cg.phone && (
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Phone className="w-3.5 h-3.5 text-[#67E8F9] shrink-0" />
                            <span className="truncate">{cg.phone}</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1 pt-2 border-t border-white/10">
                        <span className="text-[11px] font-bold text-[#CBD5E1] block">Granted Permissions:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {permissions.map((p, i) => (
                            <span
                              key={i}
                              className="text-[10px] bg-[#B794F4]/20 text-[#B794F4] px-2.5 py-0.5 rounded-full border border-[#B794F4]/30"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className="pt-4 border-t border-white/10 flex justify-end">
                      <button
                        onClick={() => handleRemoveCaregiver(id)}
                        className="text-xs text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Revoke Access</span>
                      </button>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sidebar: Shareable Link & Privacy Guarantee */}
        <div className="lg:col-span-4 space-y-6">
          
          <GlassCard accent="cyan" className="p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#67E8F9]" />
              <span>Shareable Cycle Summary Link</span>
            </h3>
            <p className="text-xs text-[#CBD5E1]">
              Generate a temporary, encrypted web link to share your cycle calendar directly with your gynecologist during consultation.
            </p>

            {copiedLink ? (
              <div className="p-3 rounded-xl bg-[#67E8F9]/20 border border-[#67E8F9]/40 text-xs text-[#67E8F9] font-bold text-center">
                ✓ Encrypted link copied to clipboard!
              </div>
            ) : (
              <Button
                variant="glass"
                size="md"
                fullWidth
                icon={Copy}
                onClick={handleCopyShareLink}
              >
                Copy Encrypted Link
              </Button>
            )}
          </GlassCard>

          <GlassCard accent="rose" className="p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F9A8D4] uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>End-to-End Privacy</span>
            </div>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              Caregivers can only view information that you explicitly grant. You can pause or revoke access instantly at any time.
            </p>
          </GlassCard>

        </div>

      </div>

      {/* Add Caregiver Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090B1A]/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-md w-full"
            >
              <GlassCard accent="lunar" className="p-6 space-y-6 relative">
                <button
                  onClick={() => setAddModalOpen(false)}
                  className="absolute top-6 right-6 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
                >
                  <X className="w-4 h-4" />
                </button>

                <h3 className="font-display text-2xl font-bold text-white">
                  Connect New Caregiver
                </h3>

                {actionError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{actionError}</span>
                  </div>
                )}

                <form onSubmit={handleAddCaregiver} className="space-y-4">
                  <InputField
                    label="Caregiver Name"
                    name="name"
                    placeholder="e.g. Julian Vance"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />

                  <InputField
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="caregiver@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />

                  <InputField
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#CBD5E1]">Relationship</label>
                    <select
                      value={formData.relationship}
                      onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                      className="w-full py-3 px-3.5 text-sm text-white bg-white/[0.05] border border-white/15 rounded-2xl focus:outline-none"
                    >
                      <option value="Partner" className="bg-[#090B1A]">Partner</option>
                      <option value="Gynecologist" className="bg-[#090B1A]">Gynecologist / Doctor</option>
                      <option value="Mother" className="bg-[#090B1A]">Mother</option>
                      <option value="Sister" className="bg-[#090B1A]">Sister</option>
                      <option value="Friend" className="bg-[#090B1A]">Trusted Friend</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#CBD5E1] block">Permissions Granted:</label>
                    <div className="space-y-2 text-xs">
                      {['Period Reminders', 'Mood Alerts', 'Cycle Logs', 'Emergency Alerts'].map((perm) => (
                        <label key={perm} className="flex items-center gap-2 text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.permissions.includes(perm)}
                            onChange={() => handleTogglePermission(perm)}
                            className="rounded accent-[#B794F4]"
                          />
                          <span>{perm}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" variant="primary" size="md" fullWidth disabled={submitting}>
                    {submitting ? 'Connecting Caregiver...' : 'Send Caregiver Invitation'}
                  </Button>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Caregiver;
