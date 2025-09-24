import React from 'react';
import type { ImageFile } from '../types';
import UploadIcon from './icons/UploadIcon';

interface ImageUploaderProps {
  uploadedImages: ImageFile[];
  setUploadedImages: React.Dispatch<React.SetStateAction<ImageFile[]>>;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ uploadedImages, setUploadedImages }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files).slice(0, 5);
      
      // Fix: Explicitly type the 'file' parameter to 'File' to resolve type inference errors.
      const filePromises = files.map((file: File) => {
        return new Promise<ImageFile>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const base64String = (e.target?.result as string).split(',')[1];
            resolve({
              file: file,
              preview: URL.createObjectURL(file),
              base64: base64String,
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      Promise.all(filePromises).then(imageFiles => {
        setUploadedImages(imageFiles);
      });
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...uploadedImages];
    URL.revokeObjectURL(newImages[index].preview);
    newImages.splice(index, 1);
    setUploadedImages(newImages);
  };

  return (
    <div>
      <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg border-2 border-dashed border-gray-500 flex flex-col items-center justify-center p-6 transition duration-300 ease-in-out">
        <UploadIcon />
        <span className="mt-2 block text-sm font-semibold">
          {uploadedImages.length > 0 ? `${uploadedImages.length}/5 ảnh đã chọn` : 'Tải lên tối đa 5 ảnh'}
        </span>
        <span className="text-xs text-gray-400">PNG, JPG, WEBP</span>
        <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="image/*" onChange={handleFileChange} />
      </label>
      {uploadedImages.length > 0 && (
        <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-2">
          {uploadedImages.map((image, index) => (
            <div key={index} className="relative group">
              <img src={image.preview} alt={`preview ${index}`} className="w-full h-full object-cover rounded-md aspect-square" />
              <button
                onClick={() => removeImage(index)}
                className="absolute top-1 right-1 bg-black bg-opacity-60 text-white rounded-full p-1 w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove image"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;