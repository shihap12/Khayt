<?php require_once '../includes/config.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['error'=>'POST مطلوب'],405);
$body = json_decode(file_get_contents('php://input'),true) ?? [];
$name    = trim($body['name']    ?? '');
$email   = trim($body['email']   ?? '');
$subject = trim($body['subject'] ?? '');
$message = trim($body['message'] ?? '');
if (!$name || !$email || !$message) respond(['error'=>'الحقول المطلوبة ناقصة'],422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) respond(['error'=>'البريد الإلكتروني غير صالح'],422);
// في التطبيق الحقيقي: أرسل إيميل أو احفظ في قاعدة البيانات
respond(['ok'=>true,'message'=>'تم إرسال رسالتك! سنرد عليك خلال 24 ساعة.']);
