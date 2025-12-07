import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image as ImageIcon, Plus } from 'lucide-react';
import { getHairRecordsByType, createHairRecord, getHairImagesByRecordId } from '../services/hairstyle';
import { HairRecord, HairImage } from '../lib/supabase';

export default function Home() {
  const navigate = useNavigate();
  const [modelRecords, setModelRecords] = useState<HairRecord[]>([]);
  const [meRecords, setMeRecords] = useState<HairRecord[]>([]);
  const [images, setImages] = useState<Map<string, HairImage[]>>(new Map());
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [modelData, meData] = await Promise.all([
        getHairRecordsByType('model'),
        getHairRecordsByType('me'),
      ]);

      setModelRecords(modelData);
      setMeRecords(meData);

      const allRecords = [...modelData, ...meData];
      const imagesMap = new Map<string, HairImage[]>();

      for (const record of allRecords) {
        const recordImages = await getHairImagesByRecordId(record.id);
        if (recordImages.length > 0) {
          imagesMap.set(record.id, recordImages);
        }
      }
      setImages(imagesMap);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddNew(type: 'model' | 'me') {
    try {
      const newRecord = await createHairRecord(type);
      setShowAddModal(false);
      navigate(`/record/${newRecord.id}`);
    } catch (error) {
      console.error('Error creating record:', error);
      alert('記録の作成に失敗しました');
    }
  }

  function getFirstImage(recordId: string): HairImage | undefined {
    return images.get(recordId)?.[0];
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-slate-600">読み込み中...</div>
      </div>
    );
  }

  const RecordGrid = ({ records, title, color }: { records: HairRecord[], title: string, color: string }) => (
    <div className="mb-8">
      <h2 className={`text-lg font-bold text-slate-800 mb-4 ${color}`}>{title}</h2>
      {records.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl">
          <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <p className="text-slate-500 text-sm">記録がまだありません</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {records.map((record) => {
            const firstImage = getFirstImage(record.id);
            return (
              <div
                key={record.id}
                onClick={() => navigate(`/record/${record.id}`)}
                className="cursor-pointer group transition-transform duration-300 active:scale-95"
              >
                <div className="aspect-square bg-white rounded-2xl shadow-lg overflow-hidden flex items-center justify-center">
                  {firstImage ? (
                    <img
                      src={firstImage.image_url}
                      alt="髪型"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="w-12 h-12 text-slate-300" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-6 pb-4 sticky top-0 bg-gradient-to-b from-slate-50 to-transparent z-10">
          <h1 className="text-3xl font-bold text-slate-800">HairStyle Log</h1>
          <p className="text-slate-600 text-sm mt-1">髪型の記録を管理</p>
        </div>

        <div className="px-4 pb-24">
          <RecordGrid records={modelRecords} title="モデル" color="text-blue-600" />
          <RecordGrid records={meRecords} title="自分" color="text-green-600" />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 px-4 py-6 bg-gradient-to-t from-slate-50 to-transparent">
        <button
          onClick={() => setShowAddModal(true)}
          className="w-full bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 shadow-lg active:scale-95"
        >
          <Plus className="w-5 h-5" />
          新しい髪型を追加
        </button>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end z-50">
          <div className="w-full bg-white rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">
                どの髪型に追加しますか？
              </h2>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => handleAddNew('model')}
                  className="p-4 border-2 border-blue-200 rounded-2xl text-left hover:bg-blue-50 transition-colors active:scale-95"
                >
                  <p className="font-semibold text-slate-800">モデル</p>
                  <p className="text-sm text-slate-600 mt-1">理想の髪型を追加</p>
                </button>
                <button
                  onClick={() => handleAddNew('me')}
                  className="p-4 border-2 border-green-200 rounded-2xl text-left hover:bg-green-50 transition-colors active:scale-95"
                >
                  <p className="font-semibold text-slate-800">自分</p>
                  <p className="text-sm text-slate-600 mt-1">実際の髪型を追加</p>
                </button>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-full mt-6 py-3 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl transition-colors"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
