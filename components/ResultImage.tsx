
import React from 'react';
import DownloadIcon from './icons/DownloadIcon';

interface ResultImageProps {
  src: string;
}

const ResultImage: React.FC<ResultImageProps> = ({ src }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = src;
    link.download = `generated-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="group relative aspect-square overflow-hidden rounded-lg">
      <img src={src} alt="Generated result" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center">
        <button
          onClick={handleDownload}
          className="bg-white/20 backdrop-blur-sm text-white rounded-full p-3 transform scale-0 group-hover:scale-100 transition-transform duration-300 ease-in-out hover:bg-white/30"
          aria-label="Tải Về"
        >
          <DownloadIcon />
        </button>
      </div>
    </div>
  );
};

export default ResultImage;
   