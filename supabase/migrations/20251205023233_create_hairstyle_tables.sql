/*
  # HairStyle Log データベーススキーマ

  1. 新しいテーブル
    - `hairstyles`
      - `id` (uuid, primary key)
      - `type` (text) - "model" または "me"
      - `memo` (text) - メモ欄
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `hairstyle_images`
      - `id` (uuid, primary key)
      - `hairstyle_id` (uuid, foreign key)
      - `image_url` (text) - 画像のURL
      - `position` (integer) - 画像の位置（0-3）
      - `created_at` (timestamp)

  2. セキュリティ
    - 両テーブルでRLSを有効化
    - パブリックアクセス用のポリシーを設定（SELECT, INSERT, UPDATE, DELETE）

  3. 初期データ
    - "model" と "me" の2つのレコードを作成
*/

-- hairstylesテーブルの作成
CREATE TABLE IF NOT EXISTS hairstyles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('model', 'me')),
  memo text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- hairstyle_imagesテーブルの作成
CREATE TABLE IF NOT EXISTS hairstyle_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hairstyle_id uuid NOT NULL REFERENCES hairstyles(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  position integer NOT NULL CHECK (position >= 0 AND position <= 3),
  created_at timestamptz DEFAULT now(),
  UNIQUE(hairstyle_id, position)
);

-- インデックスの作成
CREATE INDEX IF NOT EXISTS idx_hairstyles_type ON hairstyles(type);
CREATE INDEX IF NOT EXISTS idx_hairstyle_images_hairstyle_id ON hairstyle_images(hairstyle_id);

-- RLSを有効化
ALTER TABLE hairstyles ENABLE ROW LEVEL SECURITY;
ALTER TABLE hairstyle_images ENABLE ROW LEVEL SECURITY;

-- パブリックアクセス用のポリシー
CREATE POLICY "Anyone can view hairstyles"
  ON hairstyles FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert hairstyles"
  ON hairstyles FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update hairstyles"
  ON hairstyles FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete hairstyles"
  ON hairstyles FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Anyone can view hairstyle images"
  ON hairstyle_images FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert hairstyle images"
  ON hairstyle_images FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update hairstyle images"
  ON hairstyle_images FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete hairstyle images"
  ON hairstyle_images FOR DELETE
  TO public
  USING (true);

-- 初期データの挿入
INSERT INTO hairstyles (type, memo)
VALUES 
  ('model', ''),
  ('me', '')
ON CONFLICT DO NOTHING;