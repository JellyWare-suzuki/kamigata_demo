/*
  # ストレージ RLS ポリシーの追加

  1. ストレージオブジェクトへのアクセス許可
    - SELECT (読み取り): すべてのユーザーが許可
    - INSERT (アップロード): anon および authenticated ユーザーが許可
    - UPDATE (更新): anon および authenticated ユーザーが許可
    - DELETE (削除): anon および authenticated ユーザーが許可
*/

DROP POLICY IF EXISTS "Anyone can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can delete images" ON storage.objects;

CREATE POLICY "Public can view images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'hairstyle-images');

CREATE POLICY "Anon and authenticated can upload"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'hairstyle-images');

CREATE POLICY "Anon and authenticated can update"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'hairstyle-images')
WITH CHECK (bucket_id = 'hairstyle-images');

CREATE POLICY "Anon and authenticated can delete"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (bucket_id = 'hairstyle-images');
