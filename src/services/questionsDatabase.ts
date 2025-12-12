/**
 * Quiz Questions Database
 * 
 * Massive question bank for Quiz game
 */

import { QuizQuestion, QuizCategory } from './quizService';

// ============================================================================
// GENERAL KNOWLEDGE - معلومات عامة
// ============================================================================
const generalQuestions: QuizQuestion[] = [
    // Easy
    { id: 'g1', question: 'ما هي عاصمة المملكة العربية السعودية؟', answers: ['الرياض', 'جدة', 'مكة', 'المدينة'], correctIndex: 0, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g2', question: 'كم عدد أيام السنة؟', answers: ['360', '365', '366', '350'], correctIndex: 1, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g3', question: 'ما هو أكبر محيط في العالم؟', answers: ['الأطلسي', 'الهندي', 'الهادي', 'المتجمد'], correctIndex: 2, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g4', question: 'ما هو لون السماء صافية؟', answers: ['أحمر', 'أخضر', 'أزرق', 'أصفر'], correctIndex: 2, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g5', question: 'كم شهر في السنة؟', answers: ['10', '11', '12', '13'], correctIndex: 2, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g6', question: 'ما هي عاصمة مصر؟', answers: ['الإسكندرية', 'القاهرة', 'الجيزة', 'أسوان'], correctIndex: 1, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g7', question: 'كم عدد ألوان قوس قزح؟', answers: ['5', '6', '7', '8'], correctIndex: 2, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g8', question: 'ما هو أصغر كوكب في المجموعة الشمسية؟', answers: ['المريخ', 'عطارد', 'بلوتو', 'الزهرة'], correctIndex: 1, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g9', question: 'كم عدد أرجل العنكبوت؟', answers: ['6', '8', '10', '4'], correctIndex: 1, category: 'general', difficulty: 'easy', points: 10 },
    { id: 'g10', question: 'ما هو الغاز الذي نتنفسه؟', answers: ['ثاني أكسيد الكربون', 'النيتروجين', 'الأكسجين', 'الهيدروجين'], correctIndex: 2, category: 'general', difficulty: 'easy', points: 10 },

    // Medium
    { id: 'g11', question: 'ما هي أكبر دولة عربية من حيث المساحة؟', answers: ['مصر', 'السعودية', 'الجزائر', 'السودان'], correctIndex: 2, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g12', question: 'من هو مخترع المصباح الكهربائي؟', answers: ['أينشتاين', 'إديسون', 'نيوتن', 'فاراداي'], correctIndex: 1, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g13', question: 'ما هي أصغر دولة في العالم؟', answers: ['موناكو', 'الفاتيكان', 'سان مارينو', 'مالطا'], correctIndex: 1, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g14', question: 'كم عدد عظام جسم الإنسان البالغ؟', answers: ['186', '206', '226', '256'], correctIndex: 1, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g15', question: 'ما هي اللغة الأكثر انتشاراً في العالم؟', answers: ['الإنجليزية', 'الصينية', 'الإسبانية', 'العربية'], correctIndex: 1, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g16', question: 'كم عدد أسنان الإنسان البالغ؟', answers: ['28', '30', '32', '34'], correctIndex: 2, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g17', question: 'ما هو العنصر الأكثر وفرة في الغلاف الجوي؟', answers: ['الأكسجين', 'النيتروجين', 'ثاني أكسيد الكربون', 'الأرجون'], correctIndex: 1, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g18', question: 'كم عدد قارات العالم؟', answers: ['5', '6', '7', '8'], correctIndex: 2, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g19', question: 'ما هو أكبر عضو في جسم الإنسان؟', answers: ['الكبد', 'القلب', 'الجلد', 'الرئة'], correctIndex: 2, category: 'general', difficulty: 'medium', points: 20 },
    { id: 'g20', question: 'كم عدد أركان الإسلام؟', answers: ['4', '5', '6', '7'], correctIndex: 1, category: 'general', difficulty: 'medium', points: 20 },

    // Hard
    { id: 'g21', question: 'ما هو الاسم العلمي للإنسان؟', answers: ['Homo Erectus', 'Homo Sapiens', 'Homo Habilis', 'Homo Naledi'], correctIndex: 1, category: 'general', difficulty: 'hard', points: 30 },
    { id: 'g22', question: 'كم عدد الكروموسومات في جسم الإنسان؟', answers: ['23', '44', '46', '48'], correctIndex: 2, category: 'general', difficulty: 'hard', points: 30 },
    { id: 'g23', question: 'ما هي أقدم جامعة في العالم؟', answers: ['بولونيا', 'أكسفورد', 'القرويين', 'الأزهر'], correctIndex: 2, category: 'general', difficulty: 'hard', points: 30 },
    { id: 'g24', question: 'كم تبلغ درجة حرارة الشمس؟', answers: ['5,500°C', '10,000°C', '15,000°C', '20,000°C'], correctIndex: 0, category: 'general', difficulty: 'hard', points: 30 },
    { id: 'g25', question: 'ما هو رمز الذهب في الجدول الدوري؟', answers: ['Ag', 'Au', 'Go', 'Gd'], correctIndex: 1, category: 'general', difficulty: 'hard', points: 30 },
];

// ============================================================================
// SPORTS - رياضة
// ============================================================================
const sportsQuestions: QuizQuestion[] = [
    // Easy
    { id: 's1', question: 'كم لاعب في فريق كرة القدم؟', answers: ['9', '10', '11', '12'], correctIndex: 2, category: 'sports', difficulty: 'easy', points: 10 },
    { id: 's2', question: 'من فاز بكأس العالم 2022؟', answers: ['فرنسا', 'الأرجنتين', 'البرازيل', 'إنجلترا'], correctIndex: 1, category: 'sports', difficulty: 'easy', points: 10 },
    { id: 's3', question: 'أين أقيمت أولمبياد 2020؟', answers: ['لندن', 'ريو', 'طوكيو', 'باريس'], correctIndex: 2, category: 'sports', difficulty: 'easy', points: 10 },
    { id: 's4', question: 'كم نقطة تساوي الرمية الحرة في كرة السلة؟', answers: ['1', '2', '3', '4'], correctIndex: 0, category: 'sports', difficulty: 'easy', points: 10 },
    { id: 's5', question: 'ما هو لون البطاقة التي تعني طرد اللاعب؟', answers: ['صفراء', 'حمراء', 'خضراء', 'زرقاء'], correctIndex: 1, category: 'sports', difficulty: 'easy', points: 10 },
    { id: 's6', question: 'كم شوط في مباراة كرة القدم؟', answers: ['2', '3', '4', '5'], correctIndex: 0, category: 'sports', difficulty: 'easy', points: 10 },
    { id: 's7', question: 'ما هي رياضة محمد صلاح؟', answers: ['كرة السلة', 'كرة القدم', 'التنس', 'السباحة'], correctIndex: 1, category: 'sports', difficulty: 'easy', points: 10 },
    { id: 's8', question: 'كم لاعب في فريق كرة السلة؟', answers: ['4', '5', '6', '7'], correctIndex: 1, category: 'sports', difficulty: 'easy', points: 10 },

    // Medium
    { id: 's9', question: 'ما هي لعبة كرة السلة الأمريكية المحترفة؟', answers: ['NFL', 'MLB', 'NBA', 'NHL'], correctIndex: 2, category: 'sports', difficulty: 'medium', points: 20 },
    { id: 's10', question: 'من فاز بكأس العالم الأولى 1930؟', answers: ['البرازيل', 'الأرجنتين', 'أوروغواي', 'إيطاليا'], correctIndex: 2, category: 'sports', difficulty: 'medium', points: 20 },
    { id: 's11', question: 'كم مرة فازت البرازيل بكأس العالم؟', answers: ['3', '4', '5', '6'], correctIndex: 2, category: 'sports', difficulty: 'medium', points: 20 },
    { id: 's12', question: 'من هو هداف كأس العالم 2022؟', answers: ['ميسي', 'مبابي', 'جيرو', 'ألفاريز'], correctIndex: 1, category: 'sports', difficulty: 'medium', points: 20 },
    { id: 's13', question: 'أين يلعب ريال مدريد مبارياته؟', answers: ['كامب نو', 'سانتياغو برنابيو', 'واندا متروبوليتانو', 'أنفيلد'], correctIndex: 1, category: 'sports', difficulty: 'medium', points: 20 },
    { id: 's14', question: 'كم عدد البطولات الكبرى في التنس؟', answers: ['2', '3', '4', '5'], correctIndex: 2, category: 'sports', difficulty: 'medium', points: 20 },
    { id: 's15', question: 'من هو الفائز بأكثر بطولات ويمبلدون للرجال؟', answers: ['نادال', 'فيدرير', 'جوكوفيتش', 'سامبراس'], correctIndex: 2, category: 'sports', difficulty: 'medium', points: 20 },

    // Hard
    { id: 's16', question: 'من هو الهداف التاريخي للدوري الإنجليزي؟', answers: ['روني', 'شيرر', 'هنري', 'لامبارد'], correctIndex: 1, category: 'sports', difficulty: 'hard', points: 30 },
    { id: 's17', question: 'كم كرة ذهبية فاز بها ميسي؟', answers: ['6', '7', '8', '9'], correctIndex: 2, category: 'sports', difficulty: 'hard', points: 30 },
    { id: 's18', question: 'من هو أسرع عداء في التاريخ؟', answers: ['تايسون غاي', 'يوسين بولت', 'كارل لويس', 'جوستين غاتلين'], correctIndex: 1, category: 'sports', difficulty: 'hard', points: 30 },
    { id: 's19', question: 'ما هو الرقم القياسي العالمي لـ 100 متر؟', answers: ['9.48', '9.58', '9.68', '9.78'], correctIndex: 1, category: 'sports', difficulty: 'hard', points: 30 },
    { id: 's20', question: 'من فاز بأول كأس أمم أوروبية؟', answers: ['ألمانيا', 'إسبانيا', 'الاتحاد السوفييتي', 'إيطاليا'], correctIndex: 2, category: 'sports', difficulty: 'hard', points: 30 },
];

// ============================================================================
// SCIENCE - علوم
// ============================================================================
const scienceQuestions: QuizQuestion[] = [
    // Easy
    { id: 'sc1', question: 'ما هو الرمز الكيميائي للماء؟', answers: ['CO2', 'H2O', 'O2', 'NaCl'], correctIndex: 1, category: 'science', difficulty: 'easy', points: 10 },
    { id: 'sc2', question: 'ما هو أقرب كوكب للشمس؟', answers: ['الزهرة', 'الأرض', 'عطارد', 'المريخ'], correctIndex: 2, category: 'science', difficulty: 'easy', points: 10 },
    { id: 'sc3', question: 'ما هي الحالات الثلاث للمادة؟', answers: ['صلب سائل غاز', 'حار بارد دافئ', 'كبير صغير متوسط', 'خفيف ثقيل متوسط'], correctIndex: 0, category: 'science', difficulty: 'easy', points: 10 },
    { id: 'sc4', question: 'ما الذي يجعل النباتات خضراء؟', answers: ['الماء', 'التربة', 'الكلوروفيل', 'الهواء'], correctIndex: 2, category: 'science', difficulty: 'easy', points: 10 },
    { id: 'sc5', question: 'كم كوكب في المجموعة الشمسية؟', answers: ['7', '8', '9', '10'], correctIndex: 1, category: 'science', difficulty: 'easy', points: 10 },
    { id: 'sc6', question: 'ما هو الكوكب الأحمر؟', answers: ['الأرض', 'المريخ', 'المشتري', 'زحل'], correctIndex: 1, category: 'science', difficulty: 'easy', points: 10 },
    { id: 'sc7', question: 'ما هو أكبر حيوان على الأرض؟', answers: ['الفيل', 'الحوت الأزرق', 'الزرافة', 'فرس النهر'], correctIndex: 1, category: 'science', difficulty: 'easy', points: 10 },

    // Medium
    { id: 'sc8', question: 'ما هي أكبر خلية في جسم الإنسان؟', answers: ['خلية الدم', 'البويضة', 'العصب', 'العضلة'], correctIndex: 1, category: 'science', difficulty: 'medium', points: 20 },
    { id: 'sc9', question: 'ما هي سرعة الضوء تقريباً؟', answers: ['100,000 كم/ث', '200,000 كم/ث', '300,000 كم/ث', '400,000 كم/ث'], correctIndex: 2, category: 'science', difficulty: 'medium', points: 20 },
    { id: 'sc10', question: 'ما هو الغاز المسؤول عن طبقة الأوزون؟', answers: ['الأكسجين', 'الأوزون', 'النيتروجين', 'الهيدروجين'], correctIndex: 1, category: 'science', difficulty: 'medium', points: 20 },
    { id: 'sc11', question: 'كم يبلغ عمر الأرض تقريباً؟', answers: ['2.5 مليار سنة', '4.5 مليار سنة', '6.5 مليار سنة', '8.5 مليار سنة'], correctIndex: 1, category: 'science', difficulty: 'medium', points: 20 },
    { id: 'sc12', question: 'ما هو أصلب معدن طبيعي؟', answers: ['الحديد', 'الذهب', 'الألماس', 'الفضة'], correctIndex: 2, category: 'science', difficulty: 'medium', points: 20 },
    { id: 'sc13', question: 'ما هي وحدة قياس الطاقة؟', answers: ['نيوتن', 'جول', 'واط', 'فولت'], correctIndex: 1, category: 'science', difficulty: 'medium', points: 20 },

    // Hard
    { id: 'sc14', question: 'ما هو العنصر الأكثر وفرة في الكون؟', answers: ['الأكسجين', 'الكربون', 'الهيدروجين', 'النيتروجين'], correctIndex: 2, category: 'science', difficulty: 'hard', points: 30 },
    { id: 'sc15', question: 'ما هو عدد أفوغادرو؟', answers: ['6.02×10²³', '6.02×10²⁴', '6.02×10²²', '6.02×10²¹'], correctIndex: 0, category: 'science', difficulty: 'hard', points: 30 },
    { id: 'sc16', question: 'ما هو أثقل عنصر طبيعي؟', answers: ['الرصاص', 'اليورانيوم', 'البلوتونيوم', 'الراديوم'], correctIndex: 1, category: 'science', difficulty: 'hard', points: 30 },
    { id: 'sc17', question: 'كم تبعد الشمس عن الأرض؟', answers: ['100 مليون كم', '150 مليون كم', '200 مليون كم', '250 مليون كم'], correctIndex: 1, category: 'science', difficulty: 'hard', points: 30 },
    { id: 'sc18', question: 'ما هي أسرع جزيئة معروفة؟', answers: ['الإلكترون', 'الفوتون', 'النيوترينو', 'البروتون'], correctIndex: 1, category: 'science', difficulty: 'hard', points: 30 },
];

// ============================================================================
// HISTORY - تاريخ
// ============================================================================
const historyQuestions: QuizQuestion[] = [
    // Easy
    { id: 'h1', question: 'في أي عام هبط الإنسان على القمر؟', answers: ['1965', '1969', '1971', '1975'], correctIndex: 1, category: 'history', difficulty: 'easy', points: 10 },
    { id: 'h2', question: 'من بنى الأهرامات؟', answers: ['الرومان', 'الفراعنة', 'اليونانيون', 'البابليون'], correctIndex: 1, category: 'history', difficulty: 'easy', points: 10 },
    { id: 'h3', question: 'ما هو أطول نهر في العالم؟', answers: ['الأمازون', 'النيل', 'الميسيسيبي', 'اليانغتسي'], correctIndex: 1, category: 'history', difficulty: 'easy', points: 10 },
    { id: 'h4', question: 'من اكتشف أمريكا؟', answers: ['فاسكو دي غاما', 'كولومبوس', 'ماجلان', 'كوك'], correctIndex: 1, category: 'history', difficulty: 'easy', points: 10 },
    { id: 'h5', question: 'متى بدأت الحرب العالمية الثانية؟', answers: ['1935', '1939', '1941', '1943'], correctIndex: 1, category: 'history', difficulty: 'easy', points: 10 },

    // Medium
    { id: 'h6', question: 'متى بدأت الحرب العالمية الأولى؟', answers: ['1912', '1914', '1916', '1918'], correctIndex: 1, category: 'history', difficulty: 'medium', points: 20 },
    { id: 'h7', question: 'من هو فاتح القسطنطينية؟', answers: ['صلاح الدين', 'محمد الفاتح', 'هارون الرشيد', 'عمر بن الخطاب'], correctIndex: 1, category: 'history', difficulty: 'medium', points: 20 },
    { id: 'h8', question: 'متى انتهت الحرب العالمية الثانية؟', answers: ['1943', '1944', '1945', '1946'], correctIndex: 2, category: 'history', difficulty: 'medium', points: 20 },
    { id: 'h9', question: 'من هو مؤسس الإمبراطورية المغولية؟', answers: ['تيمورلنك', 'جنكيز خان', 'هولاكو', 'بابور'], correctIndex: 1, category: 'history', difficulty: 'medium', points: 20 },
    { id: 'h10', question: 'متى سقط جدار برلين؟', answers: ['1985', '1987', '1989', '1991'], correctIndex: 2, category: 'history', difficulty: 'medium', points: 20 },
    { id: 'h11', question: 'من هو أول رئيس للولايات المتحدة؟', answers: ['لينكولن', 'واشنطن', 'جيفرسون', 'آدامز'], correctIndex: 1, category: 'history', difficulty: 'medium', points: 20 },

    // Hard
    { id: 'h12', question: 'في أي عام سقطت الأندلس؟', answers: ['1453', '1492', '1520', '1600'], correctIndex: 1, category: 'history', difficulty: 'hard', points: 30 },
    { id: 'h13', question: 'متى أنشئت الأمم المتحدة؟', answers: ['1943', '1944', '1945', '1946'], correctIndex: 2, category: 'history', difficulty: 'hard', points: 30 },
    { id: 'h14', question: 'من هو قائد معركة حطين؟', answers: ['صلاح الدين', 'نور الدين', 'عماد الدين', 'أسد الدين'], correctIndex: 0, category: 'history', difficulty: 'hard', points: 30 },
    { id: 'h15', question: 'متى وقعت معركة عين جالوت؟', answers: ['1250', '1260', '1270', '1280'], correctIndex: 1, category: 'history', difficulty: 'hard', points: 30 },
    { id: 'h16', question: 'من هو مؤسس الدولة الأموية؟', answers: ['عمر بن عبدالعزيز', 'معاوية بن أبي سفيان', 'عبدالملك بن مروان', 'الوليد بن عبدالملك'], correctIndex: 1, category: 'history', difficulty: 'hard', points: 30 },
];

// ============================================================================
// GEOGRAPHY - جغرافيا
// ============================================================================
const geographyQuestions: QuizQuestion[] = [
    // Easy
    { id: 'geo1', question: 'ما هي أعلى قمة جبلية في العالم؟', answers: ['كليمنجارو', 'K2', 'إيفرست', 'مون بلان'], correctIndex: 2, category: 'geography', difficulty: 'easy', points: 10 },
    { id: 'geo2', question: 'ما هي عاصمة اليابان؟', answers: ['كيوتو', 'أوساكا', 'طوكيو', 'هيروشيما'], correctIndex: 2, category: 'geography', difficulty: 'easy', points: 10 },
    { id: 'geo3', question: 'ما هي أكبر قارة في العالم؟', answers: ['أفريقيا', 'أوروبا', 'آسيا', 'أمريكا الشمالية'], correctIndex: 2, category: 'geography', difficulty: 'easy', points: 10 },
    { id: 'geo4', question: 'ما هي عاصمة فرنسا؟', answers: ['ليون', 'باريس', 'مارسيليا', 'نيس'], correctIndex: 1, category: 'geography', difficulty: 'easy', points: 10 },
    { id: 'geo5', question: 'أي بحر يقع بين أوروبا وأفريقيا؟', answers: ['البحر الأحمر', 'البحر الأسود', 'البحر المتوسط', 'بحر العرب'], correctIndex: 2, category: 'geography', difficulty: 'easy', points: 10 },
    { id: 'geo6', question: 'ما هي عاصمة المملكة المتحدة؟', answers: ['مانشستر', 'ليفربول', 'لندن', 'برمنغهام'], correctIndex: 2, category: 'geography', difficulty: 'easy', points: 10 },

    // Medium
    { id: 'geo7', question: 'ما هي أكبر صحراء في العالم؟', answers: ['الربع الخالي', 'الصحراء الكبرى', 'أنتاركتيكا', 'غوبي'], correctIndex: 2, category: 'geography', difficulty: 'medium', points: 20 },
    { id: 'geo8', question: 'ما هي أطول سلسلة جبال في العالم؟', answers: ['الهيمالايا', 'الألب', 'الأنديز', 'روكي'], correctIndex: 2, category: 'geography', difficulty: 'medium', points: 20 },
    { id: 'geo9', question: 'أي دولة لها أكبر عدد سكان؟', answers: ['الهند', 'الصين', 'أمريكا', 'إندونيسيا'], correctIndex: 0, category: 'geography', difficulty: 'medium', points: 20 },
    { id: 'geo10', question: 'ما هي أكبر جزيرة في العالم؟', answers: ['مدغشقر', 'بورنيو', 'غرينلاند', 'نيو غينيا'], correctIndex: 2, category: 'geography', difficulty: 'medium', points: 20 },
    { id: 'geo11', question: 'أي نهر يمر عبر مصر؟', answers: ['الفرات', 'النيل', 'دجلة', 'الأمازون'], correctIndex: 1, category: 'geography', difficulty: 'medium', points: 20 },
    { id: 'geo12', question: 'ما هي عاصمة أستراليا؟', answers: ['سيدني', 'ملبورن', 'كانبرا', 'بريزبن'], correctIndex: 2, category: 'geography', difficulty: 'medium', points: 20 },

    // Hard
    { id: 'geo13', question: 'ما هي أصغر دولة عربية مساحة؟', answers: ['البحرين', 'قطر', 'الكويت', 'لبنان'], correctIndex: 0, category: 'geography', difficulty: 'hard', points: 30 },
    { id: 'geo14', question: 'كم دولة تحدها البرازيل؟', answers: ['8', '9', '10', '11'], correctIndex: 2, category: 'geography', difficulty: 'hard', points: 30 },
    { id: 'geo15', question: 'ما أعمق نقطة في المحيطات؟', answers: ['خندق ماريانا', 'خندق تونغا', 'خندق جافا', 'خندق بورتوريكو'], correctIndex: 0, category: 'geography', difficulty: 'hard', points: 30 },
    { id: 'geo16', question: 'أي بحيرة هي الأكبر مساحة؟', answers: ['بايكال', 'فيكتوريا', 'قزوين', 'سوبيريور'], correctIndex: 2, category: 'geography', difficulty: 'hard', points: 30 },
];

// ============================================================================
// ENTERTAINMENT - ترفيه
// ============================================================================
const entertainmentQuestions: QuizQuestion[] = [
    // Easy
    { id: 'e1', question: 'من هو بطل فيلم Titanic؟', answers: ['توم هانكس', 'براد بيت', 'ليوناردو دي كابريو', 'جوني ديب'], correctIndex: 2, category: 'entertainment', difficulty: 'easy', points: 10 },
    { id: 'e2', question: 'ما هي سلسلة أفلام هاري بوتر؟', answers: ['6 أفلام', '7 أفلام', '8 أفلام', '9 أفلام'], correctIndex: 2, category: 'entertainment', difficulty: 'easy', points: 10 },
    { id: 'e3', question: 'ما هو اسم ميكي ماوس بالعربية؟', answers: ['الفأر الذكي', 'ميكي موس', 'الفأر ميكي', 'ميكي الفأر'], correctIndex: 2, category: 'entertainment', difficulty: 'easy', points: 10 },
    { id: 'e4', question: 'ما هي لعبة فيفا؟', answers: ['لعبة سباق', 'لعبة كرة قدم', 'لعبة حروب', 'لعبة ألغاز'], correctIndex: 1, category: 'entertainment', difficulty: 'easy', points: 10 },
    { id: 'e5', question: 'من هو صوت سبونج بوب العربي؟', answers: ['أحمد شوقي', 'طارق النهري', 'محمد هنيدي', 'أحمد حلمي'], correctIndex: 1, category: 'entertainment', difficulty: 'easy', points: 10 },

    // Medium
    { id: 'e6', question: 'من هو مخرج سلسلة Lord of the Rings؟', answers: ['كريستوفر نولان', 'بيتر جاكسون', 'ستيفن سبيلبرغ', 'جيمس كاميرون'], correctIndex: 1, category: 'entertainment', difficulty: 'medium', points: 20 },
    { id: 'e7', question: 'ما هو أكثر فيلم ربحاً في التاريخ؟', answers: ['Titanic', 'Avatar', 'Avengers: Endgame', 'Star Wars'], correctIndex: 1, category: 'entertainment', difficulty: 'medium', points: 20 },
    { id: 'e8', question: 'من غنى أغنية "بشرة خير"؟', answers: ['عمرو دياب', 'حسين الجسمي', 'محمد حماقي', 'تامر حسني'], correctIndex: 1, category: 'entertainment', difficulty: 'medium', points: 20 },
    { id: 'e9', question: 'ما هي منصة البث التي أنتجت Squid Game؟', answers: ['أمازون', 'ديزني+', 'نتفليكس', 'HBO'], correctIndex: 2, category: 'entertainment', difficulty: 'medium', points: 20 },
    { id: 'e10', question: 'من هو مؤلف هاري بوتر؟', answers: ['ستيفن كينغ', 'جي كي رولينق', 'جورج مارتن', 'تولكين'], correctIndex: 1, category: 'entertainment', difficulty: 'medium', points: 20 },

    // Hard
    { id: 'e11', question: 'في أي سنة صدرت لعبة Minecraft؟', answers: ['2009', '2011', '2013', '2015'], correctIndex: 1, category: 'entertainment', difficulty: 'hard', points: 30 },
    { id: 'e12', question: 'كم فيلم في سلسلة Marvel Cinematic Universe حتى 2023؟', answers: ['25', '30', '33', '35'], correctIndex: 2, category: 'entertainment', difficulty: 'hard', points: 30 },
    { id: 'e13', question: 'من هو أكثر فنان مبيعاً في التاريخ؟', answers: ['مايكل جاكسون', 'إلفيس بريسلي', 'البيتلز', 'إيمينيم'], correctIndex: 1, category: 'entertainment', difficulty: 'hard', points: 30 },
    { id: 'e14', question: 'متى تأسست شركة نينتندو؟', answers: ['1889', '1929', '1969', '1989'], correctIndex: 0, category: 'entertainment', difficulty: 'hard', points: 30 },
    { id: 'e15', question: 'كم حلقة في أنمي ناروتو شيبودن؟', answers: ['400', '450', '500', '550'], correctIndex: 2, category: 'entertainment', difficulty: 'hard', points: 30 },
];

// ============================================================================
// EXPORT ALL QUESTIONS
// ============================================================================
export const ALL_QUESTIONS: QuizQuestion[] = [
    ...generalQuestions,
    ...sportsQuestions,
    ...scienceQuestions,
    ...historyQuestions,
    ...geographyQuestions,
    ...entertainmentQuestions,
];

export function getQuestionsByCategory(category: QuizCategory): QuizQuestion[] {
    return ALL_QUESTIONS.filter(q => q.category === category);
}

export function getTotalQuestionCount(): number {
    return ALL_QUESTIONS.length;
}

export function getQuestionCountByCategory(): Record<QuizCategory, number> {
    return {
        general: generalQuestions.length,
        sports: sportsQuestions.length,
        science: scienceQuestions.length,
        history: historyQuestions.length,
        geography: geographyQuestions.length,
        entertainment: entertainmentQuestions.length,
    };
}
