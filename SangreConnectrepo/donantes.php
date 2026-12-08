<?php
/* Registrar, editar y eliminar donantes. */
require 'config.php';
$d = entrada();
$accion = $d['accion'] ?? '';

if ($accion === 'crear') {
    $v = validarDonante($db, $d, true);
    $token = bin2hex(random_bytes(16));
    $q = $db->prepare('INSERT INTO donantes (nombre, nac, tel, sangre, zona, dias, hora, privacidad, token) VALUES (?,?,?,?,?,?,?,1,?)');
    $q->execute([$v['nombre'], $v['nac'], $v['tel'], $v['sangre'], $v['zona'], $v['dias'], $v['hora'], $token]);
    responder(['ok' => true, 'id' => (string)$db->lastInsertId(), 'token' => $token]);
}

if ($accion === 'editar') {
    $id = (int)($d['id'] ?? 0);
    $q = $db->prepare('SELECT * FROM donantes WHERE id = ?');
    $q->execute([$id]);
    $actual = $q->fetch();
    if (!$actual) fallo('No existe ese donante.', null, 404);
    $dueno = !empty($d['token']) && hash_equals((string)$actual['token'], (string)$d['token']);
    if (!esAdmin() && !$dueno) fallo('No tienes permiso para editar este donante.', null, 403);
    if (!isset($d['nac'])) $d['nac'] = $actual['nac'] ?: '';
    $v = validarDonante($db, $d, false, $id);
    $u = $db->prepare('UPDATE donantes SET nombre=?, nac=?, tel=?, sangre=?, zona=?, dias=?, hora=? WHERE id=?');
    $u->execute([$v['nombre'], $v['nac'], $v['tel'], $v['sangre'], $v['zona'], $v['dias'], $v['hora'], $id]);
    responder(['ok' => true]);
}

if ($accion === 'eliminar') {
    soloAdmin();
    $id = (int)($d['id'] ?? 0);
    $db->prepare('DELETE FROM avisos WHERE donante_id = ?')->execute([$id]);
    $db->prepare('DELETE FROM donantes WHERE id = ?')->execute([$id]);
    responder(['ok' => true]);
}
fallo('Acción no válida.');
