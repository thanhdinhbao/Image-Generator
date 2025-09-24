
import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { ImageFile, QualityOption } from './types';
import ImageUploader from './components/ImageUploader';
import Switch from './components/Switch';
import ResultImage from './components/ResultImage';
import Loader from './components/Loader';

const App: React.FC = () => {
  const [uploadedImages, setUploadedImages] = useState<ImageFile[]>([]);
  const [removeBackground, setRemoveBackground] = useState<boolean>(false);
  const [characterPrompt, setCharacterPrompt] = useState<string>('');
  const [scenePrompt, setScenePrompt] = useState<string>('');
  const [quality, setQuality] = useState<QualityOption>('2K');
  const [generatedImages, setGeneratedImages] = useState<(string | null)[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = useCallback(async (base64Image: string, mimeType: string): Promise<string | null> => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API key is not configured.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const textPrompt = `Edit this image with the following instructions.
      Character details: ${characterPrompt || 'As in the original image'}.
      Scene details: ${scenePrompt || 'As in the original image'}.
      ${removeBackground ? 'The background should be completely removed and made transparent.' : ''}
      The output image quality should be ${quality}.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
          parts: [
            { inlineData: { data: base64Image, mimeType } },
            { text: textPrompt },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });
      
      const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
      if (imagePart && imagePart.inlineData) {
        return imagePart.inlineData.data;
      }
      return null;
    } catch (e) {
      console.error(e);
      // Return null to indicate failure for this specific generation
      return null;
    }
  }, [characterPrompt, scenePrompt, removeBackground, quality]);

  const handleGenerateClick = async () => {
    if (uploadedImages.length === 0) {
      setError('Vui lòng tải lên ít nhất một ảnh.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    const baseImage = uploadedImages[0];
    const generationPromises = Array(7).fill(null).map(() => generateImage(baseImage.base64, baseImage.file.type));

    const results = await Promise.allSettled(generationPromises);

    const successfulImages = results.map(result => 
      result.status === 'fulfilled' ? result.value : null
    );

    setGeneratedImages(successfulImages);
    setIsLoading(false);

    if (successfulImages.every(img => img === null)) {
        setError('Không thể tạo ảnh. Vui lòng thử lại.');
    }
  };

  const qualityOptions: QualityOption[] = ['2K', '4K', '8K'];

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">
            Chỉnh Sửa Ảnh
          </h1>
          <p className="mt-2 text-lg text-gray-400">Sáng tạo nhân vật với sức mạnh của Gemini</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Controls */}
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 flex flex-col gap-6">
            <ImageUploader uploadedImages={uploadedImages} setUploadedImages={setUploadedImages} />
            
            <Switch label="Remove background" enabled={removeBackground} setEnabled={setRemoveBackground} />

            <div>
              <label htmlFor="char-prompt" className="block text-sm font-medium text-gray-300 mb-2">Đặc điểm nhân vật</label>
              <textarea
                id="char-prompt"
                rows={4}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="vd: tóc vàng, mắt xanh, mặc áo giáp bạc..."
                value={characterPrompt}
                onChange={(e) => setCharacterPrompt(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="scene-prompt" className="block text-sm font-medium text-gray-300 mb-2">Bối cảnh mong muốn</label>
              <textarea
                id="scene-prompt"
                rows={4}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                placeholder="vd: trong một khu rừng thần tiên, trên đỉnh núi tuyết..."
                value={scenePrompt}
                onChange={(e) => setScenePrompt(e.target.value)}
              />
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-2">Chất lượng ảnh đầu ra</h3>
              <div className="flex space-x-2">
                {qualityOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setQuality(opt)}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all duration-200 ${
                      quality === opt
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerateClick}
              disabled={isLoading || uploadedImages.length === 0}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-4 px-4 rounded-lg text-lg hover:from-purple-700 hover:to-indigo-700 transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center"
            >
              {isLoading && <Loader small={true}/>}
              <span className="ml-2">{isLoading ? 'Đang tạo...' : 'Tạo Ảnh'}</span>
            </button>
             {error && <p className="text-red-400 text-center text-sm mt-2">{error}</p>}
          </div>

          {/* Right Column: Results */}
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 min-h-[500px]">
            <h2 className="text-2xl font-bold mb-4 text-gray-200">Kết quả</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {isLoading && Array(7).fill(0).map((_, index) => (
                <div key={index} className="aspect-square bg-gray-700 rounded-lg flex items-center justify-center animate-pulse">
                  <Loader />
                </div>
              ))}
              {!isLoading && generatedImages.map((imgSrc, index) => (
                imgSrc ? (
                  <ResultImage key={index} src={`data:image/png;base64,${imgSrc}`} />
                ) : (
                   generatedImages.length > 0 && <div key={index} className="aspect-square bg-gray-700 rounded-lg flex items-center justify-center text-red-400 text-xs text-center p-2">Lỗi tạo ảnh</div>
                )
              ))}
               {!isLoading && generatedImages.length === 0 && (
                 <div className="col-span-full h-64 flex items-center justify-center text-gray-500">
                    Hình ảnh của bạn sẽ xuất hiện ở đây...
                 </div>
               )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
   