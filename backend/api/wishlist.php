<?php require_once '../includes/config.php';
$method = $_SERVER['REQUEST_METHOD'];
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

if ($method === 'GET') {
  $wl    = $_SESSION['wishlist'] ?? [];
  $items = array_values(array_filter($products, fn($p) => in_array($p['id'], $wl)));
  respond(['items'=>$items, 'count'=>count($items)]);
}
if ($method === 'POST') {
  $pid    = (int)($body['product_id'] ?? 0);
  $action = $body['action'] ?? 'add';
  if ($action === 'add') {
    if (!in_array($pid, $_SESSION['wishlist'] ?? [])) $_SESSION['wishlist'][] = $pid;
    respond(['ok'=>true, 'message'=>'أُضيفت للمفضلة']);
  }
  if ($action === 'remove') {
    $_SESSION['wishlist'] = array_values(array_filter($_SESSION['wishlist'] ?? [], fn($id) => $id !== $pid));
    respond(['ok'=>true]);
  }
}
respond(['error'=>'طلب غير صالح'], 400);
