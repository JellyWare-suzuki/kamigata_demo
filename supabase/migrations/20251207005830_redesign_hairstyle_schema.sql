/*
  # HairStyle Log スキーマの再設計

  1. 既存テーブルの削除
    - 固定の "model" と "me" レコードの仕様から移行
    - 複数の髪型記録（HairRecord）を管理できるスキーマに変更

  2. 新テーブル
    - `hair_records`
      - `id` (uuid, primary key)
      - `type` (text) - "model" または "me"
      - `memo` (text) - メモ欄
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `hair_images`
      - `id` (uuid, primary key)
      - `record_id` (uuid, foreign key)
      - `image_url` (text) - 画像URL
      - `position` (integer) - 画像の位置（0-3）
      - `created_at` (timestamp)

  3. セキュリティ
    - RLS を有効化して、匿名ユーザーと認証ユーザーがアクセス可能に
    - INSERT, UPDATE, SELECT, DELETE を許可
*/

-- 既存のテーブルを削除
DROP TABLE IF EXISTS hairstyle_images CASCADE;
DROP TABLE IF EXISTS hairstyles CASCADE;

-- 新しい hair_records テーブルを作成
CREATE TABLE IF NOT EXISTS hair_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('model', 'me')),
  memo text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 新しい hair_images テーブルを作成
CREATE TABLE IF NOT EXISTS hair_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id uuid NOT NULL REFERENCES hair_records(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  position integer NOT NULL CHECK (position >= 0 AND position <= 3),
  created_at timestamptz DEFAULT now(),
  UNIQUE(record_id, position)
);

-- インデックスを作成
CREATE INDEX IF NOT EXISTS idx_hair_records_type ON hair_records(type);
CREATE INDEX IF NOT EXISTS idx_hair_records_created_at ON hair_records(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hair_images_record_id ON hair_images(record_id);

-- RLS を有効化
ALTER TABLE hair_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE hair_images ENABLE ROW LEVEL SECURITY;

-- hair_records テーブルのポリシー
CREATE POLICY "Allow public view hair records"
  ON hair_records FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow anon and authenticated insert hair records"
  ON hair_records FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow anon and authenticated update hair records"
  ON hair_records FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon and authenticated delete hair records"
  ON hair_records FOR DELETE
  TO anon, authenticated
  USING (true);

-- hair_images テーブルのポリシー
CREATE POLICY "Allow public view hair images"
  ON hair_images FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow anon and authenticated insert hair images"
  ON hair_images FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow anon and authenticated update hair images"
  ON hair_images FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon and authenticated delete hair images"
  ON hair_images FOR DELETE
  TO anon, authenticated
  USING (true);
