<?php
// ============================================================
// backend/api/auth.php — تسجيل الدخول وإنشاء الحساب (مرتبط بقاعدة البيانات Khayt)
// ============================================================
require_once __DIR__ . '/../includes/config.php';

$method = $_SERVER['REQUEST_METHOD'];

// تسجيل الخروج
if (isset($_GET['logout'])) {
  unset($_SESSION['user']);
  respond(['ok' => true, 'message' => 'تم تسجيل الخروج بنجاح']);
}

// فحص الجلسة الحالية
if ($method === 'GET') {
  if (!empty($_SESSION['user'])) {
    respond(['ok' => true, 'logged_in' => true, 'user' => $_SESSION['user']]);
  }
  respond(['ok' => true, 'logged_in' => false, 'user' => null]);
}

if ($method !== 'POST') {
  respond(['ok' => false, 'message' => 'طريقة الطلب غير مدعومة'], 405);
}

$body   = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $body['action'] ?? 'login';

try {
  $db = getDB();
} catch (PDOException $e) {
  respond(['ok' => false, 'message' => 'تعذّر الاتصال بقاعدة البيانات: تأكد من تشغيل MySQL واستيراد khayt.sql'], 500);
}

// ── تسجيل الدخول ─────────────────────────────────────────────
if ($action === 'login') {
  $email    = trim($body['email'] ?? '');
  $password = $body['password'] ?? '';

  if ($email === '' || $password === '') {
    respond(['ok' => false, 'message' => 'الرجاء إدخال البريد الإلكتروني وكلمة المرور'], 400);
  }

  $stmt = $db->prepare('SELECT user_id, fname, lname, Email, password FROM User_Account WHERE Email = ? LIMIT 1');
  $stmt->execute([$email]);
  $user = $stmt->fetch();

  if (!$user) {
    respond(['ok' => false, 'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة'], 401);
  }

  // يدعم كلمة المرور المشفرة بـ password_hash أو النصية (للاختبار)
  $valid = password_verify($password, $user['password']) || $password === $user['password'];
  if (!$valid) {
    respond(['ok' => false, 'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة'], 401);
  }

  $_SESSION['user'] = [
    'user_id' => (int)$user['user_id'],
    'fname'   => $user['fname'],
    'lname'   => $user['lname'],
    'email'   => $user['Email'],
  ];

  respond(['ok' => true, 'message' => 'تم تسجيل الدخول بنجاح', 'user' => $_SESSION['user']]);
}

// ── إنشاء حساب جديد ──────────────────────────────────────────
if ($action === 'register') {
  $fname    = trim($body['fname'] ?? '');
  $lname    = trim($body['lname'] ?? '');
  $email    = trim($body['email'] ?? '');
  $password = $body['password'] ?? '';
  $city     = trim($body['city'] ?? '');
  $street   = trim($body['street'] ?? '');

  if ($fname === '' || $lname === '' || $email === '' || $password === '') {
    respond(['ok' => false, 'message' => 'الرجاء ملء جميع الحقول المطلوبة'], 400);
  }

  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(['ok' => false, 'message' => 'صيغة البريد الإلكتروني غير صحيحة'], 400);
  }

  if (strlen($password) < 6) {
    respond(['ok' => false, 'message' => 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'], 400);
  }

  // التحقق من عدم تكرار البريد
  $check = $db->prepare('SELECT user_id FROM User_Account WHERE Email = ? LIMIT 1');
  $check->execute([$email]);
  if ($check->fetch()) {
    respond(['ok' => false, 'message' => 'هذا البريد الإلكتروني مسجّل مسبقاً'], 409);
  }

  $hash = password_hash($password, PASSWORD_DEFAULT);

  $db->beginTransaction();
  try {
    $insUser = $db->prepare('INSERT INTO User_Account (fname, lname, Email, password) VALUES (?, ?, ?, ?)');
    $insUser->execute([$fname, $lname, $email, $hash]);
    $userId = (int)$db->lastInsertId();

    $insCust = $db->prepare('INSERT INTO Customer (user_id, city, street) VALUES (?, ?, ?)');
    $insCust->execute([$userId, $city ?: null, $street ?: null]);

    // ربط المستخدم بدور customer إذا كان موجوداً في جدول Role
    $roleStmt = $db->prepare("SELECT role_id FROM Role WHERE role_name = 'customer' LIMIT 1");
    $roleStmt->execute();
    $role = $roleStmt->fetch();
    if ($role) {
      $insRole = $db->prepare('INSERT INTO User_Role (user_id, role_id, Start) VALUES (?, ?, CURDATE())');
      $insRole->execute([$userId, $role['role_id']]);
    }

    $db->commit();
  } catch (PDOException $e) {
    $db->rollBack();
    respond(['ok' => false, 'message' => 'حدث خطأ أثناء إنشاء الحساب'], 500);
  }

  $_SESSION['user'] = [
    'user_id' => $userId,
    'fname'   => $fname,
    'lname'   => $lname,
    'email'   => $email,
  ];

  respond(['ok' => true, 'message' => 'تم إنشاء الحساب بنجاح', 'user' => $_SESSION['user']], 201);
}

respond(['ok' => false, 'message' => 'إجراء غير معروف'], 400);
