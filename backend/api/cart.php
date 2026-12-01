<?php
require_once '../includes/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

if ($method === 'GET') {
  $cart  = $_SESSION['cart']  ?? [];
  $items = [];
  foreach ($cart as $pid => $qty) {
    foreach ($products as $p) {
      if ($p['id'] == $pid) { $p['qty'] = $qty; $items[] = $p; }
    }
  }
  $subtotal = array_sum(array_map(fn($i) => $i['price'] * $i['qty'], $items));
  $shipping  = $subtotal >= 300 ? 0 : 25;
  respond(['items'=>$items, 'subtotal'=>$subtotal, 'shipping'=>$shipping, 'total'=>$subtotal+$shipping, 'count'=>array_sum(array_column($items,'qty'))]);
}

if ($method === 'POST') {
  $action = $body['action'] ?? '';
  $pid    = (int)($body['product_id'] ?? 0);
  $qty    = max(1, (int)($body['qty'] ?? 1));

  if ($action === 'add') {
    $_SESSION['cart'][$pid] = ($_SESSION['cart'][$pid] ?? 0) + $qty;
    respond(['ok'=>true, 'message'=>'تمت الإضافة للسلة']);
  }
  if ($action === 'update') {
    if ($qty <= 0) unset($_SESSION['cart'][$pid]);
    else           $_SESSION['cart'][$pid] = $qty;
    respond(['ok'=>true]);
  }
  if ($action === 'remove') {
    unset($_SESSION['cart'][$pid]);
    respond(['ok'=>true, 'message'=>'تم الحذف من السلة']);
  }
  if ($action === 'clear') {
    $_SESSION['cart'] = [];
    respond(['ok'=>true]);
  }
}

respond(['error'=>'طلب غير صالح'], 400);
