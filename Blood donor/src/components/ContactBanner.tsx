import { Mail, Phone } from 'lucide-react';

export default function ContactBanner() {
  return (
    <div className="bg-red-600 text-white py-3 overflow-hidden relative">
      <div className="whitespace-nowrap animate-marquee flex items-center gap-6">
        <span className="text-sm font-medium">
          ⚠️ WARNING: DO NOT PAY ANY AMOUNT TO ANY PERSON — IF ANY ISSUES CONTACT:
        </span>
        <a
          href="mailto:kalishgowtham709@gmail.com"
          className="inline-flex items-center gap-2 hover:underline"
        >
          <Mail size={16} />
          <span className="font-semibold">kalishgowtham709@gmail.com</span>
        </a>
        <a
          href="tel:6379272639"
          className="inline-flex items-center gap-2 hover:underline"
        >
          <Phone size={16} />
          <span className="font-semibold">6379272639</span>
        </a>

        {/* Duplicate for seamless loop */}
        <span className="text-sm font-medium">
          ⚠️ WARNING: DO NOT PAY ANY AMOUNT TO ANY PERSON — IF ANY ISSUES CONTACT:
        </span>
        <a
          href="mailto:kalishgowtham709@gmail.com"
          className="inline-flex items-center gap-2 hover:underline"
        >
          <Mail size={16} />
          <span className="font-semibold">kalishgowtham709@gmail.com</span>
        </a>
        <a
          href="tel:6379272639"
          className="inline-flex items-center gap-2 hover:underline"
        >
          <Phone size={16} />
          <span className="font-semibold">6379272639</span>
        </a>
      </div>

      {/* ✅ Instant start, smooth continuous animation */}
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        .animate-marquee {
          display: inline-flex;
          animation: marquee 22s linear infinite; /* starts fast and smooth */
        }
      `}</style>
    </div>
  );
}
