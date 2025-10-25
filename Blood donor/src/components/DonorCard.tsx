import { Phone, MessageCircle, MapPin, Droplet, User } from 'lucide-react';
import { Donor } from '../types';

interface DonorCardProps {
  donor: Donor;
}


export default function DonorCard({ donor }: DonorCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-red-600">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-red-100 p-3 rounded-full">
            <User className="text-red-600" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{donor.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Droplet className="text-red-600" size={16} />
              <span className="text-2xl font-bold text-red-600">{donor.bloodGroup}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-gray-700">
          <MapPin size={18} className="text-gray-500" />
          <span className="font-medium">{donor.street}, {donor.district}</span>
        </div>

        <div className="flex items-center gap-2 text-gray-700">
          <Phone size={18} className="text-gray-500" />
          <a href={`tel:${donor.mobile}`} className="hover:text-red-600 font-medium">
            {donor.mobile}
          </a>
        </div>

        {donor.whatsapp && (
          <div className="flex items-center gap-2 text-gray-700">
            <MessageCircle size={18} className="text-green-600" />
            <a
              href={`https://wa.me/${donor.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-green-600 font-medium"
            >
              {donor.whatsapp}
            </a>
          </div>
        )}

        {donor.description && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-sm text-gray-600">{donor.description}</p>
          </div>
        )} 
      </div>
    </div>
  );
}
