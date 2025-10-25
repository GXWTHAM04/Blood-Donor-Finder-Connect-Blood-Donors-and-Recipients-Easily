import { useState, useEffect } from 'react';
import { X, CreditCard as Edit2, Trash2, User as UserIcon, Copy, Check } from 'lucide-react';
import { Donor } from '../types';
import { supabase } from '../lib/supabase';
import AlertModal from './AlertModal';

interface DonorProfileProps {
  donorKey: string;
  onClose: () => void;
  onProfileDeleted: () => void;
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function DonorProfile({ donorKey, onClose, onProfileDeleted }: DonorProfileProps) {
  const [donor, setDonor] = useState<Donor | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bloodGroup: 'A+',
    district: '',
    street: '',
    mobile: '',
    whatsapp: '',
    description: '',
    isActive: true,
  });

  useEffect(() => {
    fetchDonorProfile();
  }, [donorKey]);

  const fetchDonorProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('donors')
        .select('*')
        .eq('donor_key', donorKey)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const donorData: Donor = {
          id: data.id,
          name: data.name,
          bloodGroup: data.blood_group,
          district: data.district,
          street: data.street,
          mobile: data.mobile,
          whatsapp: data.whatsapp || undefined,
          description: data.description || undefined,
          createdAt: data.created_at,
          isActive: data.is_active,
          donorKey: data.donor_key,
        };
        setDonor(donorData);
        setFormData({
          name: donorData.name,
          bloodGroup: donorData.bloodGroup,
          district: donorData.district,
          street: donorData.street,
          mobile: donorData.mobile,
          whatsapp: donorData.whatsapp || '',
          description: donorData.description || '',
          isActive: donorData.isActive,
        });
      }
    } catch (error) {
      console.error('Error fetching donor profile:', error);
      setAlertMessage('Failed to load profile. Please check your donor key.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('donors')
        .update({
          name: formData.name,
          blood_group: formData.bloodGroup,
          district: formData.district,
          street: formData.street,
          mobile: formData.mobile,
          whatsapp: formData.whatsapp || null,
          description: formData.description || null,
          is_active: formData.isActive,
        })
        .eq('donor_key', donorKey);

      if (error) throw error;

      setAlertMessage('Profile updated successfully!');
      setEditing(false);
      await fetchDonorProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      setAlertMessage('Failed to update profile. Please try again.');
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('donors')
        .delete()
        .eq('donor_key', donorKey);

      if (error) throw error;

      setAlertMessage('Profile deleted successfully!');
      setShowDeleteConfirm(false);
      setTimeout(() => {
        onProfileDeleted();
      }, 1500);
    } catch (error) {
      console.error('Error deleting profile:', error);
      setAlertMessage('Failed to delete profile. Please try again.');
      setShowDeleteConfirm(false);
    }
  };

  const handleToggleActive = async () => {
    if (donor?.isActive) {
      setShowDeactivateModal(true);
    } else {
      await updateActiveStatus(true);
    }
  };

  const updateActiveStatus = async (newActiveState: boolean) => {
    try {
      const { error } = await supabase
        .from('donors')
        .update({ is_active: newActiveState })
        .eq('donor_key', donorKey);

      if (error) throw error;

      await fetchDonorProfile();
      setAlertMessage(`Profile ${newActiveState ? 'activated' : 'deactivated'} successfully!`);
    } catch (error) {
      console.error('Error toggling active status:', error);
      setAlertMessage('Failed to update status. Please try again.');
    }
  };

  const handleDeactivateConfirm = async () => {
    if (!deactivateReason) {
      setAlertMessage('Please select a reason for deactivation.');
      return;
    }
    setShowDeactivateModal(false);
    await updateActiveStatus(false);
    setDeactivateReason('');
  };

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(donorKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      setAlertMessage('Failed to copy donor key.');
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-12 text-center">
          <UserIcon className="mx-auto text-red-600 mb-4 animate-pulse" size={64} />
          <h3 className="text-2xl font-bold text-gray-600">Loading Profile...</h3>
        </div>
      </div>
    );
  }

  if (!donor) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-12 text-center max-w-md">
          <h3 className="text-2xl font-bold text-gray-600 mb-4">Profile Not Found</h3>
          <p className="text-gray-500 mb-6">Invalid donor key or profile has been deleted.</p>
          <button
            onClick={onClose}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-red-600 flex items-center gap-2">
            <UserIcon size={28} />
            My Donor Profile
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X size={28} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6 bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">Your Donor Key</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-white px-4 py-2 rounded border border-gray-300 text-sm font-mono text-gray-800">
                {donorKey}
              </code>
              <button
                onClick={handleCopyKey}
                className="bg-red-600 hover:bg-red-700 text-white p-2 rounded transition-colors flex items-center gap-2 px-4"
                title="Copy donor key"
              >
                {copied ? <Check size={20} /> : <Copy size={20} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-2">Save this key safely to access your profile from any device.</p>
          </div>

          <div className="mb-6 flex items-center justify-between bg-gray-50 p-4 rounded-lg">
            <div>
              <p className="text-sm text-gray-600 mb-1">Profile Status</p>
              <p className="text-lg font-semibold text-gray-900">
                {donor?.isActive ? 'Active (Visible to Others)' : 'Inactive (Hidden)'}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={donor?.isActive || false}
                onChange={handleToggleActive}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          {!editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Name</label>
                <p className="text-lg font-semibold text-gray-900">{donor.name}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Blood Group</label>
                <p className="text-lg font-semibold text-red-600">{donor.bloodGroup}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">District</label>
                <p className="text-lg font-semibold text-gray-900">{donor.district}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Street/Area</label>
                <p className="text-lg font-semibold text-gray-900">{donor.street}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Mobile</label>
                <p className="text-lg font-semibold text-gray-900">{donor.mobile}</p>
              </div>

              {donor.whatsapp && (
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">WhatsApp</label>
                  <p className="text-lg font-semibold text-gray-900">{donor.whatsapp}</p>
                </div>
              )}

              {donor.description && (
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
                  <p className="text-gray-900">{donor.description}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setEditing(true)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Edit2 size={20} />
                  Edit Profile
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 size={20} />
                  Delete Profile
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Group *</label>
                <select
                  required
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none"
                >
                  {BLOOD_GROUPS.map(group => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">District *</label>
                <input
                  type="text"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Street/Area Name *</label>
                <input
                  type="text"
                  required
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp Number (Optional)</label>
                <input
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-red-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-6 py-3 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {alertMessage && (
        <AlertModal
          message={alertMessage}
          onClose={() => setAlertMessage('')}
        />
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Deletion</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete your donor profile? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeactivateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Going Offline?</h3>
            <p className="text-gray-700 mb-4">
              Please tell us why you want to deactivate your profile:
            </p>
            <div className="space-y-2 mb-6">
              <label className="flex items-center p-3 border-2 border-gray-200 rounded-lg hover:border-red-300 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="deactivate-reason"
                  value="gave_blood"
                  checked={deactivateReason === 'gave_blood'}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  className="mr-3 text-red-600 focus:ring-red-500"
                />
                <span className="text-gray-700">I gave blood recently</span>
              </label>
              <label className="flex items-center p-3 border-2 border-gray-200 rounded-lg hover:border-red-300 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="deactivate-reason"
                  value="not_available"
                  checked={deactivateReason === 'not_available'}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  className="mr-3 text-red-600 focus:ring-red-500"
                />
                <span className="text-gray-700">Not available temporarily</span>
              </label>
              <label className="flex items-center p-3 border-2 border-gray-200 rounded-lg hover:border-red-300 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="deactivate-reason"
                  value="health_reasons"
                  checked={deactivateReason === 'health_reasons'}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  className="mr-3 text-red-600 focus:ring-red-500"
                />
                <span className="text-gray-700">Health reasons</span>
              </label>
              <label className="flex items-center p-3 border-2 border-gray-200 rounded-lg hover:border-red-300 cursor-pointer transition-colors">
                <input
                  type="radio"
                  name="deactivate-reason"
                  value="other"
                  checked={deactivateReason === 'other'}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  className="mr-3 text-red-600 focus:ring-red-500"
                />
                <span className="text-gray-700">Other reasons</span>
              </label>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleDeactivateConfirm}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                Deactivate
              </button>
              <button
                onClick={() => {
                  setShowDeactivateModal(false);
                  setDeactivateReason('');
                }}
                className="flex-1 border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-3 px-6 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
