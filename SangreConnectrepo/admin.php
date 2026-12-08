<?php
/* Acceso del administrador con código (sesión de PHP). */
require 'config.php';
$d = entrada();
$accion = $d['accion'] ?? '';
if ($accion === 'login') {
    if (hash_equals(ADMIN_CODE, (string)($d['codigo'] ?? ''))) { $_SESSION['admin'] = true; responder(['ok' => true]); }
    fallo('Código incorrecto', 'cod', 401);
}
if ($accion === 'logout') { $_SESSION['admin'] = false; responder(['ok' => true]); }
responder(['admin' => esAdmin()]);
