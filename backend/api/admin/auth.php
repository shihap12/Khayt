<?php require_once '../../includes/config.php';
$body = json_decode(file_get_contents('php://input'),true) ?? [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $user = trim($body['username'] ?? '');
  $pass = trim($body['password'] ?? '');
  if ($user === 'admin' && $pass === 'khayt2025') {
    $_SESSION['admin_logged_in'] = true;
    respond(['ok'=>true,'message'=>'تم تسجيل الدخول']);
  }
  respond(['ok'=>false,'error'=>'بيانات الدخول غير صحيحة'],401);
}
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['logout'])) {
  session_destroy(); respond(['ok'=>true]);
}
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  respond(['logged_in'=> isset($_SESSION['admin_logged_in'])]);
}
respond(['error'=>'طلب غير صالح'],400);
