import { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [typedText, setTypedText] = useState('');
  const [index, setIndex] = useState(0);

  const fullText = '👋 Welcome to Blood Donor Finder';

  // Typing animation
  useEffect(() => {
    if (showWelcome && index < fullText.length) {
      const timer = setTimeout(() => {
        setTypedText(fullText.slice(0, index + 1));
        setIndex(index + 1);
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [index, showWelcome]);

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 bg-red-600 hover:bg-red-700 text-white p-4 rounded-full shadow-lg transition-transform duration-300 hover:scale-110 z-50"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 w-[90%] sm:w-[26rem] h-[70vh] sm:h-[36rem] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-4 rounded-t-2xl flex justify-between items-center">
            <div className="flex items-center gap-2">
              <MessageCircle size={22} />
              <span className="font-semibold">Blood Donor Finder</span>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                setShowWelcome(true);
                setTypedText('');
                setIndex(0);
              }}
              className="hover:bg-white hover:bg-opacity-20 rounded-full p-1.5 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            {showWelcome ? (
              <>
                <h2 className="text-2xl font-bold text-gray-800 mb-6 animate-fade-in">
                  {typedText}
                  <span className="border-r-2 border-gray-600 animate-pulse ml-1"></span>
                </h2>
                {typedText === fullText && (
                  <button
                    onClick={() => setShowWelcome(false)}
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-full shadow-lg transition-all duration-300"
                  >
                    Start Chat
                  </button>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full space-y-4">
                <p className="text-xl font-semibold text-gray-600 animate-pulse">
                  🩸 Coming Soon
                </p>
                <p className="text-sm text-gray-400">
                  Chatbot development in progress
                </p>

                {/* Emergency Query Section */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-700 font-medium mb-3">
                    🚨 For any emergency queries, contact us directly on WhatsApp:
                  </p>
                  <a
                    href="https://wa.me/6379272639?text=Hello%2C%20I%20need%20help%20with%20blood%20donation%20urgently."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2 px-5 rounded-full shadow-md transition-all duration-300"
                  >
                    <MessageCircle size={20} />
                    <span>Contact on WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
