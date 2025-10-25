import { useEffect, useState } from 'react';
import { Droplet, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);
  const [donorCount, setDonorCount] = useState(0);

  useEffect(() => {
    fetchDonorCount();

    const subscription = supabase
      .channel('donor_count_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'donors'
      }, () => {
        fetchDonorCount();
      })
      .subscribe();

    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        onComplete();
      }, 500);
    }, 2500);

    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [onComplete]);

  const fetchDonorCount = async () => {
    try {
      const { count, error } = await supabase
        .from('donors')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;
      setDonorCount(count || 0);
    } catch (error) {
      console.error('Error fetching donor count:', error);
    }
  };

  return (
    <div
      className={`fixed inset-0 bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center z-[100] transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="text-center">
        <div className="flex justify-center mb-8">
          <div className="relative animate-bounce">
            <Droplet className="text-white drop-shadow-2xl" size={150} />
            <div className="absolute inset-0 bg-white opacity-20 blur-3xl rounded-full animate-ping"></div>
          </div>
        </div>
        <h1 className="text-7xl md:text-8xl font-bold text-white drop-shadow-2xl animate-pulse px-4">
          Blood Donor Finder
        </h1>
        <div className="mt-8 flex items-center justify-center gap-3 bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-8 py-4 mx-auto w-fit">
          <Users className="text-white" size={32} />
          <div className="text-center">
            <p className="text-5xl font-bold text-white drop-shadow-lg">{donorCount}</p>
            <p className="text-sm font-medium text-white opacity-90">Live Donors</p>
          </div>
        </div>
        <div className="mt-6 space-y-2 px-4">
          <p className="text-xl font-bold text-white drop-shadow-lg">
            Trusted Website
          </p>
          <p className="text-lg font-semibold text-white text-opacity-95 drop-shadow-md">
            Your Data is 100% Safe & Secure with Us
          </p>
        </div>
        <div className="mt-8 flex justify-center gap-3">
          <div className="w-4 h-4 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-4 h-4 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-4 h-4 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
}
