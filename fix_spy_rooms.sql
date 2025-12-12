-- ============================================
-- إصلاح جدول spy_rooms - شغّل هذا أولاً إذا كان الجدول موجوداً
-- ============================================

-- إضافة الأعمدة الناقصة (لن يعطي خطأ إذا كانت موجودة)
DO $$ 
BEGIN
    -- إضافة عمود secret_word
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='spy_rooms' AND column_name='secret_word') THEN
        ALTER TABLE spy_rooms ADD COLUMN secret_word TEXT;
    END IF;
    
    -- إضافة عمود category
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='spy_rooms' AND column_name='category') THEN
        ALTER TABLE spy_rooms ADD COLUMN category INTEGER DEFAULT 0;
    END IF;
    
    -- إضافة عمود spy_count
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='spy_rooms' AND column_name='spy_count') THEN
        ALTER TABLE spy_rooms ADD COLUMN spy_count INTEGER DEFAULT 1;
    END IF;
    
    -- إضافة عمود winner
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='spy_rooms' AND column_name='winner') THEN
        ALTER TABLE spy_rooms ADD COLUMN winner TEXT;
    END IF;
END $$;

-- حذف عمود location إذا كان موجوداً (استُبدل بـ secret_word)
-- ALTER TABLE spy_rooms DROP COLUMN IF EXISTS location;

SELECT 'تم إصلاح جدول spy_rooms بنجاح!' as result;
