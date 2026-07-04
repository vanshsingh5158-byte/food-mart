-- ============================================================
-- Food Mart – Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- 1. Products table
CREATE TABLE products (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name       TEXT NOT NULL,
  price      DECIMAL(10, 2) NOT NULL,
  image_url  TEXT
);

-- 2. Cart items table
CREATE TABLE cart_items (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  quantity   INTEGER DEFAULT 1 NOT NULL CHECK (quantity > 0),
  UNIQUE(user_id, product_id)
);

-- 3. Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- 4. Products: anyone can read
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  USING (true);

-- 5. Cart: users can only access their own items
CREATE POLICY "Users can view own cart items"
  ON cart_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart items"
  ON cart_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart items"
  ON cart_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own cart items"
  ON cart_items FOR DELETE
  USING (auth.uid() = user_id);

-- 6. Sample product data
INSERT INTO products (name, price, image_url) VALUES
  ('Fresh Apples',       3.99,  'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=300&fit=crop'),
  ('Organic Bananas',    2.49,  'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=300&fit=crop'),
  ('Whole Milk',         4.29,  'https://images.unsplash.com/photo-1563636619-9144a068298f?w=400&h=300&fit=crop'),
  ('Sourdough Bread',    5.99,  'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop'),
  ('Free Range Eggs',    6.49,  'https://images.unsplash.com/photo-1582722878645-32a271aa7369?w=400&h=300&fit=crop'),
  ('Fresh Spinach',      2.99,  'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=300&fit=crop'),
  ('Chicken Breast',     8.99,  'https://images.unsplash.com/photo-1604503468506-a8da13d4ca13?w=400&h=300&fit=crop'),
  ('Orange Juice',       3.79,  'https://images.unsplash.com/photo-1621506289937-a8e4df240d0e?w=400&h=300&fit=crop');
