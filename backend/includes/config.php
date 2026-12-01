<?php
// ============================================================
// backend/includes/config.php  — بيانات وهمية + مساعدات
// ============================================================

session_start();

// تفعيل CORS بحيث يقدر الفرونت يتواصل مع الباكند
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

// ============================================================
// إعدادات الاتصال بقاعدة البيانات MySQL (بدون الحاجة لـ AppServ)
// عدّل القيم التالية حسب إعدادات MySQL على جهازك
// ============================================================
define('DB_HOST', '127.0.0.1');
define('DB_PORT', '3306');
define('DB_NAME', 'Khayt');
define('DB_USER', 'root');
define('DB_PASS', 'ghaith.mo.mo.kh2006');

function getDB() {
  static $pdo = null;
  if ($pdo !== null) return $pdo;

  $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
  $options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
  ];
  $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
  return $pdo;
}

// بيانات المنتجات الوهمية
$products = [
  ['id'=>1,'name'=>'ثوب المجدل العصري',      'category'=>'أثواب فلسطينية','price'=>380,'old_price'=>480,'badge'=>'جديد',          'emoji'=>'👗','rating'=>5,'reviews'=>24,'sizes'=>['S','M','L','XL'],    'colors'=>['#2D4A2E','#8B4513','#1C1C1C'],'description'=>'ثوب فلسطيني مطرز بخيوط الحرير الطبيعي من مدينة المجدل.','material'=>'قطن 100%','care'=>'غسيل يدوي'],
  ['id'=>2,'name'=>'وشاح التطريز الحريري',   'category'=>'إكسسوارات',     'price'=>120,'old_price'=>null, 'badge'=>null,            'emoji'=>'🧣','rating'=>5,'reviews'=>18,'sizes'=>['مقاس واحد'],       'colors'=>['#C41E3A','#2D4A2E'],'description'=>'وشاح حريري مطرز بأنماط فلسطينية تقليدية.','material'=>'حرير طبيعي','care'=>'تنظيف جاف'],
  ['id'=>3,'name'=>'قميص رام الله التراثي',  'category'=>'قمصان',          'price'=>220,'old_price'=>280,  'badge'=>'تخفيض',         'emoji'=>'👔','rating'=>4,'reviews'=>12,'sizes'=>['S','M','L','XL','XXL'],'colors'=>['#FFFFFF','#2D4A2E'],'description'=>'قميص مستوحى من تراث رام الله.','material'=>'كتان + قطن','care'=>'غسيل بارد'],
  ['id'=>4,'name'=>'بقجة بيت لحم المطرزة',   'category'=>'حقائب',          'price'=>165,'old_price'=>null, 'badge'=>'الأكثر مبيعاً', 'emoji'=>'👜','rating'=>5,'reviews'=>31,'sizes'=>['مقاس واحد'],       'colors'=>['#8B4513','#2D4A2E'],'description'=>'حقيبة يد تقليدية مطرزة بزخارف بيت لحم.','material'=>'جلد طبيعي','care'=>'تنظيف بقطعة مبللة'],
  ['id'=>5,'name'=>'ثوب الخليل الكلاسيكي',   'category'=>'أثواب فلسطينية','price'=>420,'old_price'=>520,  'badge'=>null,            'emoji'=>'👗','rating'=>5,'reviews'=>9, 'sizes'=>['S','M','L','XL'],    'colors'=>['#1C1C1C','#8B0000'],'description'=>'ثوب خليلي أصيل بتطريز حمراء الخليل المميزة.','material'=>'قماش دمقسق','care'=>'غسيل يدوي فقط'],
  ['id'=>6,'name'=>'طرحة نابلس الفلاحية',    'category'=>'إكسسوارات',     'price'=>85, 'old_price'=>null, 'badge'=>'جديد',          'emoji'=>'🧣','rating'=>4,'reviews'=>7, 'sizes'=>['مقاس واحد'],       'colors'=>['#FFFFFF','#FFD700'],'description'=>'طرحة بيضاء مطرزة بالخيط الذهبي.','material'=>'قطن مصري','care'=>'غسيل لطيف'],
  ['id'=>7,'name'=>'معطف الشتاء الفلسطيني',  'category'=>'معاطف',          'price'=>650,'old_price'=>800,  'badge'=>'تخفيض',         'emoji'=>'🧥','rating'=>5,'reviews'=>15,'sizes'=>['S','M','L','XL'],    'colors'=>['#2D4A2E','#1C1C1C'],'description'=>'معطف دافئ بتطريز فلسطيني يدوي.','material'=>'صوف + قطن','care'=>'تنظيف جاف'],
  ['id'=>8,'name'=>'عقد الفضة الفلسطيني',    'category'=>'مجوهرات',        'price'=>95, 'old_price'=>null, 'badge'=>null,            'emoji'=>'📿','rating'=>5,'reviews'=>22,'sizes'=>['مقاس واحد'],       'colors'=>['#C0C0C0'],'description'=>'عقد فضة 925 مع تعليقة على شكل خارطة فلسطين.','material'=>'فضة 925','care'=>'تنظيف بقطعة ناعمة'],
];

$categories = [
  ['id'=>1,'name'=>'أثواب فلسطينية','count'=>24,'emoji'=>'👗'],
  ['id'=>2,'name'=>'قمصان مطرزة',   'count'=>18,'emoji'=>'👔'],
  ['id'=>3,'name'=>'إكسسوارات',     'count'=>32,'emoji'=>'🧣'],
  ['id'=>4,'name'=>'حقائب يدوية',   'count'=>15,'emoji'=>'👜'],
  ['id'=>5,'name'=>'المجوهرات',     'count'=>28,'emoji'=>'📿'],
  ['id'=>6,'name'=>'معاطف وعبايات', 'count'=>12,'emoji'=>'🧥'],
];

$reviews = [
  ['name'=>'سارة أبو حمد', 'city'=>'رام الله','rating'=>5,'text'=>'الثوب المجدلي خيالي! الجودة تفوق الوصف.','emoji'=>'👩'],
  ['name'=>'ريم الحموري',  'city'=>'نابلس',   'rating'=>5,'text'=>'شحن سريع وتغليف جميل. ثوب ممتاز.','emoji'=>'👩🏻'],
  ['name'=>'ميسون سلامة', 'city'=>'الخليل',  'rating'=>5,'text'=>'أخيراً متجر يحترم التراث الفلسطيني.','emoji'=>'🧕'],
  ['name'=>'دانا عرار',    'city'=>'القدس',   'rating'=>5,'text'=>'الوشاح الحريري رائع! أنصح به بشدة.','emoji'=>'👩🏽'],
];

$orders = [
  ['id'=>'KHT-2025-001','customer'=>'سارة أبو حمد','phone'=>'0599111222','city'=>'رام الله','address'=>'شارع الاستقلال','total'=>620,'status'=>'تم التسليم', 'date'=>'2025-11-20','items'=>2,'payment'=>'cod'],
  ['id'=>'KHT-2025-002','customer'=>'ريم الحموري', 'phone'=>'0599333444','city'=>'نابلس',   'address'=>'حي المساكن',    'total'=>380,'status'=>'قيد الشحن',   'date'=>'2025-11-27','items'=>1,'payment'=>'visa'],
  ['id'=>'KHT-2025-003','customer'=>'ميسون سلامة','phone'=>'0599555666','city'=>'الخليل',  'address'=>'وسط المدينة',   'total'=>1050,'status'=>'قيد التجهيز','date'=>'2025-11-28','items'=>3,'payment'=>'paypal'],
  ['id'=>'KHT-2025-004','customer'=>'دانا عرار',   'phone'=>'0599777888','city'=>'القدس',   'address'=>'باب العامود',   'total'=>220,'status'=>'تم الاستلام','date'=>'2025-11-29','items'=>1,'payment'=>'cod'],
];

// مساعدة: أرجع JSON ونهاية
function respond($data, $code = 200) {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}
