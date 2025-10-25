import { useState, useEffect } from 'react';
import { Droplet, UserPlus, User } from 'lucide-react';
import SearchFilters from './components/SearchFilters';
import DonorCard from './components/DonorCard';
import DonorForm from './components/DonorForm';
import DonorProfile from './components/DonorProfile';
import ContactBanner from './components/ContactBanner';
import SplashScreen from './components/SplashScreen';
import AlertModal from './components/AlertModal';
import Chatbot from './components/Chatbot';
import { Donor, SearchFilters as SearchFiltersType } from './types';
import { supabase } from './lib/supabase';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [filteredDonors, setFilteredDonors] = useState<Donor[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [profileKey, setProfileKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFiltersType>({
    bloodGroup: 'All',
    district: '',
    mobile: '',
    description: '',
  });

  useEffect(() => {
    const savedKey = localStorage.getItem('donorKey');
    if (savedKey) {
      setProfileKey(savedKey);
    }
  }, []);

  useEffect(() => {
    fetchDonors();

    const channel = supabase
      .channel('donors_channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'donors' },
        (payload) => {
          if (payload.new.is_active) {
            const newDonor: Donor = {
              id: payload.new.id,
              name: payload.new.name,
              bloodGroup: payload.new.blood_group,
              district: payload.new.district,
              street: payload.new.street,
              mobile: payload.new.mobile,
              whatsapp: payload.new.whatsapp || undefined,
              description: payload.new.description || undefined,
              createdAt: payload.new.created_at,
              isActive: payload.new.is_active,
              donorKey: payload.new.donor_key,
            };
            setDonors((prev) => [newDonor, ...prev]);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'donors' },
        (payload) => {
          if (!payload.new.is_active) {
            setDonors((prev) => prev.filter((donor) => donor.id !== payload.new.id));
            setFilteredDonors((prev) => prev.filter((donor) => donor.id !== payload.new.id));
          } else {
            fetchDonors();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchDonors = async () => {
    try {
      const { data, error } = await supabase
        .from('donors')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedDonors: Donor[] = (data || []).map((donor) => ({
        id: donor.id,
        name: donor.name,
        bloodGroup: donor.blood_group,
        district: donor.district,
        street: donor.street,
        mobile: donor.mobile,
        whatsapp: donor.whatsapp || undefined,
        description: donor.description || undefined,
        createdAt: donor.created_at,
        isActive: donor.is_active,
        donorKey: donor.donor_key,
      }));

      setDonors(formattedDonors);
      setFilteredDonors(formattedDonors);
    } catch (error) {
      console.error('Error fetching donors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    let results = [...donors];

    if (filters.bloodGroup && filters.bloodGroup !== 'All') {
      results = results.filter(d => d.bloodGroup === filters.bloodGroup);
    }

    if (filters.district) {
      results = results.filter(d =>
        d.district.toLowerCase().includes(filters.district.toLowerCase())
      );
    }

    if (filters.mobile) {
      results = results.filter(d =>
        d.mobile.includes(filters.mobile) ||
        (d.whatsapp && d.whatsapp.includes(filters.mobile))
      );
    }

    if (filters.description) {
      results = results.filter(d =>
        d.description?.toLowerCase().includes(filters.description.toLowerCase())
      );
    }

    setFilteredDonors(results);
  };

  const handleAddDonor = async (newDonor: Omit<Donor, 'id' | 'createdAt' | 'isActive' | 'donorKey'>) => {
    try {
      const { data, error } = await supabase.from('donors').insert([
        {
          name: newDonor.name,
          blood_group: newDonor.bloodGroup,
          district: newDonor.district,
          street: newDonor.street,
          mobile: newDonor.mobile,
          whatsapp: newDonor.whatsapp || null,
          description: newDonor.description || null,
        },
      ]).select();

      if (error) throw error;

      if (data && data[0]) {
        const donorKey = data[0].donor_key;
        localStorage.setItem('donorKey', donorKey);
        setProfileKey(donorKey);
        setAlertMessage(`Registration successful! Your donor key has been saved. You can access your profile anytime using the Profile button.\n\nDonor Key: ${donorKey}\n\nPlease save this key safely in case you need it on another device.`);
      }

      setShowForm(false);
    } catch (error) {
      console.error('Error adding donor:', error);
      setAlertMessage('Failed to register as donor. Please try again.');
    }
  };

  const handleProfileAccess = async () => {
    if (profileKey) {
      setShowProfile(true);
    } else {
      setAlertMessage('You do not have an account. Please register as a donor first.');
    }
  };


  const handleProfileDeleted = () => {
    localStorage.removeItem('donorKey');
    setProfileKey('');
    setShowProfile(false);
    fetchDonors();
  };

  const handleProfileClose = () => {
    setShowProfile(false);
    fetchDonors();
  };

  useEffect(() => {
    handleSearch();
  }, [donors]);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50">
      <ContactBanner />

      <button
        onClick={handleProfileAccess}
        className="fixed top-6 right-6 z-50 bg-red-600 hover:bg-red-700 text-white rounded-full p-4 shadow-2xl transition-all hover:scale-110 group"
        title="My Profile"
      >
        <User size={32} />
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-1 rounded text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          My Profile
        </span>
      </button>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Droplet className="text-red-600" size={48} />
            <h1 className="text-5xl font-bold text-red-600">Blood Donor Finder</h1>
          </div>
          <p className="text-xl text-gray-600">
            Find blood donors instantly. Save lives in emergencies.
          </p>
        </header>

        {!profileKey && (
          <div className="flex justify-center mb-6">
            <button
              onClick={() => setShowForm(true)}
              className="bg-white hover:bg-red-50 text-red-600 font-bold py-4 px-8 rounded-lg shadow-lg transition-all flex items-center gap-3 text-lg border-2 border-red-600"
            >
              <UserPlus size={28} />
              Become a Donor
            </button>
          </div>
        )}

        <SearchFilters
          filters={filters}
          onFilterChange={setFilters}
          onSearch={handleSearch}
        />

        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Available Donors ({filteredDonors.length})
          </h2>
        </div>

        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Droplet className="mx-auto text-red-600 mb-4 animate-pulse" size={64} />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">Loading Donors...</h3>
            <p className="text-gray-500">Please wait</p>
          </div>
        ) : filteredDonors.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Droplet className="mx-auto text-gray-300 mb-4" size={64} />
            <h3 className="text-2xl font-bold text-gray-600 mb-2">No Donors Found</h3>
            <p className="text-gray-500">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDonors.map(donor => (
              <DonorCard key={donor.id} donor={donor} />
            ))}
          </div>
        )}

        {showForm && (
          <DonorForm
            onSubmit={handleAddDonor}
            onClose={() => setShowForm(false)}
          />
        )}

        {showProfile && profileKey && (
          <DonorProfile
            donorKey={profileKey}
            onClose={handleProfileClose}
            onProfileDeleted={handleProfileDeleted}
          />
        )}

        {alertMessage && (
          <AlertModal
            message={alertMessage}
            onClose={() => setAlertMessage('')}
          />
        )}

      </div>

      <Chatbot />
    </div>
  );
}

export default App;
