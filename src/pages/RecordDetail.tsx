import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, X, Edit2, Save, Trash2 } from 'lucide-react';
import Lightbox from '../components/Lightbox';
import {
  getHairRecordById,
  getHairImagesByRecordId,
  uploadImage,
  addHairImage,
  updateHairImage,
  deleteHairImage,
  updateHairRecordMemo,
  deleteHairRecord,
} from '../services/hairstyle';
import { HairRecord, HairImage } from '../lib/supabase';

export default function RecordDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [record, setRecord] = useState<HairRecord | null>(null);
  const [images, setImages] = useState<HairImage[]>([]);
  const [memo, setMemo] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const fileInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  async function loadData() {
    if (!id) return;

    try {
      const recordData = await getHairRecordById(id);
      if (recordData) {
        setRecord(recordData);
        setMemo(recordData.memo);
        const imagesData = await getHairImagesByRecordId(id);
        setImages(imagesData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleImageUpload(file: File, position: number) {
    if (!record) return;

    setUploading(true);
    try {
      const imageUrl = await uploadImage(file);
      const existingImage = images.find((img) => img.position === position);

      if (existingImage) {
        await updateHairImage(existingImage.id, imageUrl);
      } else {
        await addHairImage(record.id, imageUrl, position);
      }

      await loadData();
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('画像のアップロードに失敗しました');
    } finally {
      setUploading(false);
      setEditingImageId(null);
    }
  }

  async function handleDeleteImage(image: HairImage) {
    if (!confirm('この画像を削除しますか？')) return;

    try {
      await deleteHairImage(image.id, image.image_url);
      await loadData();
    } catch (error) {
      console.error('Error deleting image:', error);
      alert('画像の削除に失敗しました');
    }
  }

  async function handleSaveMemo() {
    if (!record) return;

    try {
      await updateHairRecordMemo(record.id, memo);
      alert('メモを保存しました');
    } catch (error) {
      console.error('Error saving memo:', error);
      alert('メモの保存に失敗しました');
    }
  }

  async function handleDeleteRecord() {
    if (!confirm('この記録を完全に削除しますか？')) return;

    try {
      if (record) {
        await deleteHairRecord(record.id);
        navigate('/');
      }
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('記録の削除に失敗しました');
    }
  }

  function handleFileSelect(position: number, file: File | undefined) {
    if (file) {
      handleImageUpload(file, position);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-slate-600">読み込み中...</div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-slate-600">記録が見つかりません</div>
      </div>
    );
  }

  const colorClass = record.type === 'model' ? 'from-blue-50 to-blue-100' : 'from-green-50 to-green-100';
  const buttonClass = record.type === 'model' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-green-500 hover:bg-green-600';
  const title = record.type === 'model' ? 'モデルの髪型' : '自分の髪型';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-6 pb-8 max-w-md min-h-screen flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-white rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-slate-700" />
            </button>
            <h1 className="text-2xl font-bold text-slate-800 ml-3">{title}</h1>
          </div>
          <button
            onClick={handleDeleteRecord}
            className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {[0, 1, 2, 3].map((position) => {
            const image = images.find((img) => img.position === position);

            return (
              <div
                key={position}
                className="relative aspect-square bg-white rounded-2xl shadow-lg overflow-hidden"
              >
                <div className={`w-full h-full bg-gradient-to-br ${colorClass} flex items-center justify-center`}>
                  {image ? (
                    <>
                      <img
                        src={image.image_url}
                        alt={`髪型 ${position + 1}`}
                        className="w-full h-full object-contain cursor-pointer"
                        onClick={() => setSelectedImageIndex(position)}
                      />
                      <div className="absolute top-2 right-2 flex gap-2">
                        <button
                          onClick={() => {
                            setEditingImageId(image.id);
                            fileInputRefs.current[position]?.click();
                          }}
                          className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors shadow-lg"
                          disabled={uploading}
                        >
                          <Edit2 className="w-4 h-4 text-slate-700" />
                        </button>
                        <button
                          onClick={() => handleDeleteImage(image)}
                          className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors shadow-lg"
                          disabled={uploading}
                        >
                          <X className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      onClick={() => fileInputRefs.current[position]?.click()}
                      className="w-full h-full flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
                      disabled={uploading}
                    >
                      <Plus className="w-12 h-12 mb-2" />
                      <span className="text-sm">追加</span>
                    </button>
                  )}
                </div>
                <input
                  ref={(el) => (fileInputRefs.current[position] = el)}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelect(position, e.target.files?.[0])}
                  disabled={uploading}
                />
              </div>
            );
          })}
        </div>

        {uploading && (
          <div className="mb-6 p-4 bg-blue-50 rounded-xl text-center text-blue-700 text-sm">
            アップロード中...
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-6 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">メモ</h2>
            <button
              onClick={handleSaveMemo}
              className={`flex items-center gap-2 px-3 py-2 ${buttonClass} text-white rounded-lg transition-colors text-sm`}
            >
              <Save className="w-4 h-4" />
              保存
            </button>
          </div>
          <textarea
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="髪型の詳細、オーダー内容、注意点などを記録..."
            className="flex-1 p-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
          />
        </div>
      </div>

      {selectedImageIndex !== null && (
        <Lightbox
          images={images}
          initialIndex={selectedImageIndex}
          onClose={() => setSelectedImageIndex(null)}
        />
      )}
    </div>
  );
}
