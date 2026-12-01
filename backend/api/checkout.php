<?php
require_once '../includes/config.php';

$body = json_decode(file_get_contents('php://input'), true) ?? [];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['error'=>'POST مطلوب'], 405);

$name    = trim($body['name']    ?? '');
$phone   = trim($body['phone']   ?? '');
$city    = trim($body['city']    ?? '');
$address = trim($body['address'] ?? '');
$payment = trim($body['payment'] ?? 'cod');

if (!$name || !$phone || !$city || !$address) respond(['error'=>'جميع الحقول مطلوبة'], 422);

$cart  = $_SESSION['cart'] ?? [];
if (empty($cart)) respond(['error'=>'السلة فارغة'], 400);

$items    = [];
$subtotal = 0;
foreach ($cart as $pid => $qty) {
  foreach ($products as $p) {
    if ($p['id'] == $pid) {
      $p['qty'] = $qty;
      $subtotal += $p['price'] * $qty;
      $items[]   = $p;
    }
  }
}
$shipping = $subtotal >= 300 ? 0 : 25;
$total    = $subtotal + $shipping;
$orderId  = 'KHT-' . date('Y') . '-' . rand(1000,9999);

$_SESSION['last_order'] = [
  'id'      => $orderId,
  'name'    => $name,
  'phone'   => $phone,
  'city'    => $city,
  'address' => $address,
  'payment' => $payment,
  'items'   => $items,
  'subtotal'=> $subtotal,
  'shipping'=> $shipping,
  'total'   => $total,
  'date'    => date('Y-m-d'),
];
$_SESSION['cart'] = [];

respond(['ok'=>true, 'order_id'=>$orderId, 'total'=>$total]);
