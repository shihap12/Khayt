<?php
require_once '../includes/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;
$search = $_GET['q']        ?? '';
$cat    = $_GET['category'] ?? '';
$sort   = $_GET['sort']     ?? '';

// GET منتج واحد
if ($method === 'GET' && $id) {
  foreach ($products as $p) {
    if ($p['id'] === $id) respond($p);
  }
  respond(['error' => 'المنتج غير موجود'], 404);
}

// GET كل المنتجات مع فلترة
if ($method === 'GET') {
  $result = $products;
  if ($search) $result = array_values(array_filter($result, fn($p) => mb_strpos($p['name'],$search)!==false || mb_strpos($p['category'],$search)!==false));
  if ($cat)    $result = array_values(array_filter($result, fn($p) => $p['category'] === $cat));
  if (isset($_GET['sale']))  $result = array_values(array_filter($result, fn($p) => $p['old_price'] !== null));
  if (isset($_GET['new']))   $result = array_values(array_filter($result, fn($p) => $p['badge'] === 'جديد'));
  if (isset($_GET['best']))  $result = array_values(array_filter($result, fn($p) => $p['reviews'] >= 20));
  if ($sort === 'price-asc')  usort($result, fn($a,$b) => $a['price'] - $b['price']);
  if ($sort === 'price-desc') usort($result, fn($a,$b) => $b['price'] - $a['price']);
  respond(['products' => $result, 'total' => count($result), 'categories' => $categories]);
}

respond(['error' => 'طلب غير صالح'], 400);
