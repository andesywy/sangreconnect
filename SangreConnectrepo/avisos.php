<?php
/* El donante responde un aviso: "si" (acepto ayudar) o "no" (no puedo acudir). */
require 'config.php';
$d = entrada();
$resp = $d['resp'] ?? '';
if (!in_array($resp, ['si', 'no'], true)) fallo('Respuesta no válida.');
$q = $db->prepare('SELECT token FROM donantes WHERE id = ?');
$q->execute([(int)($d['donante'] ?? 0)]);
$don = $q->fetch();
if (!$don || empty($d['token']) || !hash_equals((string)$don['token'], (string)$d['token'])) fallo('No tienes permiso para responder este aviso.', null, 403);
$u = $db->prepare('UPDATE avisos SET resp = ? WHERE solicitud_id = ? AND donante_id = ?');
$u->execute([$resp, (int)($d['solicitud'] ?? 0), (int)$d['donante']]);
if ($u->rowCount() === 0) fallo('No encontramos ese aviso.', null, 404);
responder(['ok' => true]);
