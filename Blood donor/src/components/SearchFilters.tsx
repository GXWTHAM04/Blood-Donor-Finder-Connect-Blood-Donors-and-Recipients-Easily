import { Search } from 'lucide-react';
import { SearchFilters as SearchFiltersType } from '../types';

interface SearchFiltersProps {
  filters: SearchFiltersType;
  onFilterChange: (filters: SearchFiltersType) => void;
  onSearch: () => void;
}

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DISTRICTS = [
  'All ', 'Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli',
  'Tirunelveli', 'Erode', 'Vellore', 'Thoothukudi', 'Kancheepuram',
  'Thanjavur', 'Dindigul', 'Karur', 'Namakkal', 'Virudhunagar'
];

export default function SearchFilters({ filters, onFilterChange, onSearch }: SearchFiltersProps) {
  const handleChange = (field: keyof SearchFiltersType, value: string) => {
    onFilterChange({ ...filters, [field]: value });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 mb-4">
      <h2 className="text-xl font-bold text-red-600 mb-3 text-center">
        Search Blood Donors
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        {/* Blood Group */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Blood Group *
          </label>
          <select
            value={filters.bloodGroup}
            onChange={(e) => handleChange('bloodGroup', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:outline-none text-base"
          >
            {BLOOD_GROUPS.map(group => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
        </div>

        {/* District */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            District *
          </label>
          <select
            value={filters.district}
            onChange={(e) => handleChange('district', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:outline-none text-base"
          >
            {DISTRICTS.map(district => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Search Button */}
      <button
        onClick={onSearch}
        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-5 rounded-lg transition-colors flex items-center justify-center gap-2 text-base"
      >
        <Search size={20} />
        Search Donors
      </button>
    </div>
  );
}
