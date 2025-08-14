import React, { useState } from 'react';
import { 
  XMarkIcon, 
  UserPlusIcon, 
  DocumentDuplicateIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

interface ShareRoomPopupProps {
  roomId: string;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

const ShareRoomPopup: React.FC<ShareRoomPopupProps> = ({
  roomId,
  userId,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  
  const meetingLink = `${window.location.origin}/join/${roomId}`;
  
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(meetingLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Rapat Anda sudah siap
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Add People Button */}
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2">
            <UserPlusIcon className="w-5 h-5" />
            <span>Tambahkan orang</span>
          </button>

          {/* Share Link Section */}
          <div className="space-y-2">
            <p className="text-sm text-gray-700">
              Atau bagikan link rapat ini dengan orang yang
            </p>
            <p className="text-sm text-gray-700">
              Anda inginkan dalam rapat
            </p>
          </div>

          {/* Meeting Link */}
          <div className="bg-gray-100 rounded-lg p-3 flex items-center justify-between">
            <span className="text-sm text-gray-600 font-mono truncate flex-1">
              {meetingLink}
            </span>
            <button
              onClick={copyToClipboard}
              className={`ml-2 p-1 rounded transition-colors ${
                copied 
                  ? 'text-green-600 bg-green-100' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
              }`}
              title={copied ? 'Copied!' : 'Copy link'}
            >
              <DocumentDuplicateIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Security Note */}
          <div className="flex items-start space-x-2 text-sm text-gray-600">
            <ShieldCheckIcon className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
            <p>
              Orang yang menggunakan link rapat ini harus mendapatkan izin Anda sebelum dapat bergabung.
            </p>
          </div>

          {/* User Info */}
          <div className="pt-2 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Bergabung sebagai {userId}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareRoomPopup;
