<?php require_once '../includes/config.php';
$method = $_SERVER['REQUEST_METHOD'];

// GET — جلب حالة الطلب
if ($method === 'GET') {
  $oid = trim($_GET['order_id'] ?? '');
  if (!$oid) respond(['error'=>'أدخل رقم الطلب'], 400);
  foreach ($orders as $o) {
    if ($o['id'] === $oid) respond(['found'=>true, 'order'=>$o]);
  }
  if (isset($_SESSION['last_order']) && $_SESSION['last_order']['id'] === $oid) {
    respond(['found'=>true, 'order'=>['id'=>$_SESSION['last_order']['id'],'customer'=>$_SESSION['last_order']['name'],'status'=>'قيد التجهيز','date'=>$_SESSION['last_order']['date'],'total'=>$_SESSION['last_order']['total'],'items'=>count($_SESSION['last_order']['items']??[])]]);
  }
  respond(['found'=>false, 'message'=>'الطلب غير موجود'], 404);
}
// GET order confirmation
if ($method === 'GET' && isset($_GET['confirm'])) {
  respond(['order'=> $_SESSION['last_order'] ?? null]);
}
respond(['error'=>'طلب غير صالح'], 400);
