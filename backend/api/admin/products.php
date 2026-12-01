<?php
require_once '../../includes/config.php';
if (!isset($_SESSION['admin_logged_in'])) respond(['error'=>'غير مصرح'],401);

if (!isset($_SESSION['admin_products'])) $_SESSION['admin_products'] = $products;
$ap = &$_SESSION['admin_products'];

$method = $_SERVER['REQUEST_METHOD'];
$body   = json_decode(file_get_contents('php://input'),true) ?? [];
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;

if ($method === 'GET') {
  if ($id) {
    foreach ($ap as $p) if ($p['id']===$id) respond($p);
    respond(['error'=>'غير موجود'],404);
  }
  respond(['products'=>$ap,'total'=>count($ap)]);
}
if ($method === 'POST') {
  $data = [
    'id'          => count($ap)+1,
    'name'        => $body['name']        ?? '',
    'category'    => $body['category']    ?? '',
    'price'       => (float)($body['price'] ?? 0),
    'old_price'   => $body['old_price']   ? (float)$body['old_price'] : null,
    'badge'       => $body['badge']       ?: null,
    'description' => $body['description'] ?? '',
    'material'    => $body['material']    ?? '',
    'care'        => $body['care']        ?? '',
    'sizes'       => $body['sizes']       ?? ['S','M','L'],
    'colors'      => ['#2D4A2E'],
    'emoji'       => '👗','rating'=>5,'reviews'=>0,
  ];
  $ap[] = $data;
  respond(['ok'=>true,'product'=>$data]);
}
if ($method === 'PUT' && $id) {
  foreach ($ap as &$p) {
    if ($p['id']===$id) {
      foreach (['name','category','description','material','care','badge'] as $f) if (isset($body[$f])) $p[$f]=$body[$f];
      if (isset($body['price']))     $p['price']     = (float)$body['price'];
      if (isset($body['old_price'])) $p['old_price'] = $body['old_price'] ? (float)$body['old_price'] : null;
      respond(['ok'=>true,'product'=>$p]);
    }
  }
  respond(['error'=>'غير موجود'],404);
}
if ($method === 'DELETE' && $id) {
  $ap = array_values(array_filter($ap, fn($p)=>$p['id']!==$id));
  respond(['ok'=>true]);
}
respond(['error'=>'طلب غير صالح'],400);
