/*
  # ストレージ RLS ポリシーの修正

  1. 既存ポリシーの削除と新規ポリシーの追加
    - hairstyles テーブルのポリシーを修正
    - hairstyle_images テーブルのポリシーを修正
    - 匿名ユーザー (anon) と認証ユーザー (authenticated) の両方でアップロード・更新・削除を許可

  2. ポリシー内容
    - SELECT: すべてのユーザーが閲覧可能
    - INSERT: anon または authenticated ユーザーが挿入可能
    - UPDATE: anon または authenticated ユーザーが更新可能
    - DELETE: anon または authenticated ユーザーが削除可能
*/

-- 既存のポリシーを削除
DROP POLICY IF EXISTS "Anyone can view hairstyles" ON hairstyles;
DROP POLICY IF EXISTS "Anyone can insert hairstyles" ON hairstyles;
DROP POLICY IF EXISTS "Anyone can update hairstyles" ON hairstyles;
DROP POLICY IF EXISTS "Anyone can delete hairstyles" ON hairstyles;
DROP POLICY IF EXISTS "Anyone can view hairstyle images" ON hairstyle_images;
DROP POLICY IF EXISTS "Anyone can insert hairstyle images" ON hairstyle_images;
DROP POLICY IF EXISTS "Anyone can update hairstyle images" ON hairstyle_images;
DROP POLICY IF EXISTS "Anyone can delete hairstyle images" ON hairstyle_images;

-- hairstylesテーブルの新規ポリシー
CREATE POLICY "Public view hairstyles"
  ON hairstyles FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anon and authenticated can insert hairstyles"
  ON hairstyles FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anon and authenticated can update hairstyles"
  ON hairstyles FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon and authenticated can delete hairstyles"
  ON hairstyles FOR DELETE
  TO anon, authenticated
  USING (true);

-- hairstyle_imagesテーブルの新規ポリシー
CREATE POLICY "Public view hairstyle images"
  ON hairstyle_images FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anon and authenticated can insert images"
  ON hairstyle_images FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anon and authenticated can update images"
  ON hairstyle_images FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon and authenticated can delete images"
  ON hairstyle_images FOR DELETE
  TO anon, authenticated
  USING (true);
