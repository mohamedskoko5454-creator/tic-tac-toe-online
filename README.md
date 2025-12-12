# 🎮 Room Tic Tac Toe Online - Cartoon Edition

لعبة X-O متعددة اللاعبين في الوقت الفعلي بتصميم كرتوني ممتع!

![Game Preview](https://img.shields.io/badge/Version-2.0-purple?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge)
![Supabase](https://img.shields.io/badge/Supabase-Realtime-green?style=for-the-badge)

## ✨ الميزات الجديدة في النسخة 2.0

### 🏆 لوحة المتصدرين (Leaderboard)
- ترتيب اللاعبين حسب نسبة الفوز
- عرض الإحصائيات التفصيلية (فوز/خسارة/تعادل)
- سلسلة الانتصارات الأفضل
- تخزين البيانات في Supabase

### 🎨 السمات المتعددة (Themes)
اختر من بين 8 سمات جميلة:
- 🎪 **كرتوني ممتع** - الافتراضي الجديد
- 💫 **نيون متوهج** - ألوان ساطعة مع تأثيرات توهج
- 🕹️ **ريترو كلاسيكي** - أسلوب ألعاب الفيديو القديمة
- 🌊 **أعماق المحيط** - ألوان البحر الهادئة
- 🌅 **غروب الشمس** - ألوان دافئة
- 🍬 **حلوى سكرية** - ألوان الحلويات
- 🌙 **الوضع الداكن** - للعين المرتاحة
- 🎯 **الافتراضي** - التصميم الأصلي

### 💬 الدردشة في اللعبة (Chat)
- رسائل فورية أثناء اللعب
- إيموجي سريعة 👍 👏 😄 😮 🎉 💪 🔥 😎
- ردود فعل اللعبة المخصصة (Nice move!, GG!, إلخ)
- دعم المتفرجين

### 🎉 ميزات إضافية
- 🎊 **مؤثرات الاحتفال** - كونفيتي عند الفوز
- 📊 **رتب اللاعبين** - بطل أسطوري، محترف، جيد، مبتدئ
- 🌐 **دعم اللغة العربية** - واجهة عربية بالكامل
- 🎨 **تصميم كرتوني** - ظلال ثلاثية الأبعاد ورسوم متحركة
- 📱 **تصميم متجاوب** - يعمل على كل الأجهزة

---

## 🚀 البدء السريع

### 1. إعداد Supabase

1. أنشئ مشروعاً على [supabase.com](https://supabase.com)
2. افتح **SQL Editor**
3. شغّل ملف `supabase_schema.sql` أولاً
4. ثم شغّل ملف `supabase_schema_v2.sql` للميزات الجديدة

### 2. تحديث الإعدادات

افتح `src/supabaseClient.ts` وأضف بياناتك:

```typescript
const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

### 3. تشغيل التطبيق

```bash
# تثبيت الاعتماديات
npm install

# تشغيل سيرفر التطوير
npm run dev
```

افتح `http://localhost:8080` 🎮

---

## 📱 كيفية اللعب

### إنشاء غرفة
1. أدخل اسمك
2. اضغط **"إنشاء غرفة جديدة"**
3. شارك الكود مع صديقك

### الانضمام لغرفة
1. أدخل اسمك
2. أدخل كود الغرفة
3. اضغط **"الانضمام للغرفة"**

### المشاهدة
1. أدخل كود الغرفة
2. اضغط **"مشاهدة اللعبة"**

---

## 🗂️ هيكل المشروع

```
src/
├── components/
│   ├── Home.tsx          # الصفحة الرئيسية
│   ├── Game.tsx          # شاشة اللعبة
│   ├── Board.tsx         # لوحة اللعب 3×3
│   ├── ChatBox.tsx       # 💬 مكون الدردشة (جديد)
│   ├── Leaderboard.tsx   # 🏆 لوحة المتصدرين (جديد)
│   ├── ThemeSelector.tsx # 🎨 اختيار السمات (جديد)
│   └── PlayerStats.tsx   # عرض الإحصائيات
├── context/
│   └── ThemeContext.tsx  # 🎨 إدارة السمات (جديد)
├── services/
│   ├── roomService.ts    # عمليات الغرف
│   ├── chatService.ts    # 💬 خدمة الدردشة (جديد)
│   ├── profileService.ts # 🏆 خدمة الملفات الشخصية (جديد)
│   ├── statsService.ts   # الإحصائيات المحلية
│   └── soundService.ts   # المؤثرات الصوتية
├── types/
│   ├── room.ts           # أنواع الغرف
│   ├── chat.ts           # 💬 أنواع الدردشة (جديد)
│   └── player.ts         # 🏆 أنواع اللاعبين (جديد)
├── utils/
│   └── gameLogic.ts      # منطق اللعبة
├── supabaseClient.ts     # اتصال Supabase
└── index.css             # 🎨 التصميم الكرتوني (محدث)
```

---

## 🎨 السمات

كل سمة لها ألوان مخصصة:

| السمة | الخلفية | اللون الأساسي | لاعب X | لاعب O |
|-------|---------|---------------|--------|--------|
| 🎪 كرتوني | كريمي | بنفسجي | أزرق | وردي |
| 💫 نيون | داكن | بنفسجي ساطع | سيان | فوشيا |
| 🕹️ ريترو | أخضر داكن | أخضر | أخضر | أحمر |
| 🌊 محيط | أزرق فاتح | أزرق | أزرق | برتقالي |
| 🌅 غروب | برتقالي فاتح | برتقالي | بنفسجي | برتقالي |
| 🍬 حلوى | وردي فاتح | وردي | أزرق | وردي |

---

## 🔧 التقنيات

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Custom Cartoon Design
- **Backend**: Supabase (PostgreSQL + Realtime)
- **Fonts**: Baloo 2 + Fredoka One (Google Fonts)
- **Audio**: Web Audio API
- **State**: React Context + useState

---

## 📦 قاعدة البيانات

### جداول Supabase

#### `rooms` - غرف اللعب
```sql
- id, code, player_x_name, player_o_name
- board, current_turn, status, winner
```

#### `player_profiles` - ملفات اللاعبين (جديد)
```sql
- id, player_name, theme, avatar
- wins, losses, draws, games_played, win_rate
- current_streak, best_streak
```

#### `chat_messages` - رسائل الدردشة (جديد)
```sql
- id, room_id, sender_name, sender_role
- message, message_type, created_at
```

---

## 🐛 استكشاف الأخطاء

### الدردشة لا تعمل
- تأكد من تشغيل `supabase_schema_v2.sql`
- تحقق من تفعيل Realtime للجدول `chat_messages`

### لوحة المتصدرين فارغة
- تأكد من وجود جدول `player_profiles`
- العب بعض الألعاب لتسجيل النتائج

### السمات لا تتغير
- تحقق من Console للأخطاء
- جرب مسح localStorage

---

## 📄 الرخصة

MIT - استخدمها بحرية للتعلم أو كأساس لمشاريعك!

---

صُنع بـ ❤️ باستخدام React + TypeScript + Supabase

**النسخة 2.0 - Cartoon Edition** 🎪
