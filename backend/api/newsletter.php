<?php require_once '../includes/config.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['error'=>'POST مطلوب'],405);
$body  = json_decode(file_get_contents('php://input'),true) ?? [];
$email = trim($body['email'] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) respond(['error'=>'البريد غير صالح'],422);
respond(['ok'=>true,'message'=>'تم الاشتراك في النشرة البريدية!']);
