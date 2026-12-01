<?php
require_once '../../includes/config.php';
if (!isset($_SESSION['admin_logged_in'])) respond(['error'=>'غير مصرح'],401);

if (!isset($_SESSION['admin_orders'])) $_SESSION['admin_orders'] = $orders;
$ao = &$_SESSION['admin_orders'];

$method = $_SERVER['REQUEST_METHOD'];
$body   = json_decode(file_get_contents('php://input'),true) ?? [];
$status = $_GET['status'] ?? '';

if ($method === 'GET') {
  $result = $status ? array_values(array_filter($ao, fn($o)=>$o['status']===$status)) : $ao;
  respond(['orders'=>$result,'total'=>count($result)]);
}
if ($method === 'PUT') {
  $oid    = $body['order_id']  ?? '';
  $newSt  = $body['new_status']?? '';
  foreach ($ao as &$o) {
    if ($o['id']===$oid) { $o['status']=$newSt; respond(['ok'=>true,'order'=>$o]); }
  }
  respond(['error'=>'غير موجود'],404);
}
respond(['error'=>'طلب غير صالح'],400);
