<?php
/* Crear solicitudes, confirmarlas (hospital) y ampliar el aviso a otras zonas. */
require 'config.php';
global $TIPOS, $COMP, $URG;
$d = entrada();
$accion = $d['accion'] ?? '';

function donantesCompatibles($db, $sangre, $excluir = []) {
    global $COMP;
    $ok = $COMP[$sangre];
    $res = [];
    foreach ($db->query('SELECT id, zona, sangre FROM donantes ORDER BY id') as $x) {
        if (in_array($x['sangre'], $ok, true) && !in_array((int)$x['id'], $excluir, true)) $res[] = $x;
    }
    return $res;
}
function buscar($db, $id) {
    $q = $db->prepare('SELECT * FROM solicitudes WHERE id = ?');
    $q->execute([$id]);
    $s = $q->fetch();
    if (!$s) fallo('No existe esa solicitud.', null, 404);
    return $s;
}

if ($accion === 'crear') {
    $paciente = trim($d['paciente'] ?? '');
    $sangre = $d['sangre'] ?? '';
    $tel = trim($d['tel'] ?? '');
    $cant = (int)($d['cant'] ?? 0);
    $urg = $d['urg'] ?? '';
    if ($paciente === '' || mb_strlen($paciente) > 80) fallo('Escribe el nombre del paciente.', 'paciente');
    if (!preg_match('/^[\p{L}\s.\'-]+$/u', $paciente)) fallo('Escribe solo letras', 'paciente');
    if ($sangre !== '?' && !in_array($sangre, $TIPOS, true)) fallo('Elige un tipo de sangre válido.', 'sangre');
    if (!preg_match('/^\d{10}$/', $tel)) fallo('Escribe 10 dígitos, solo números', 'tel');
    if ($cant < 1 || $cant > 10) fallo('Escribe un número entero del 1 al 10', 'cant');
    if (!isset($URG[$urg])) fallo('Elige para cuándo lo necesitan.', 'urg');
    $q = $db->prepare('SELECT id, zona FROM hospitales WHERE nombre = ?');
    $q->execute([$d['hospital'] ?? '']);
    $h = $q->fetch();
    if (!$h) fallo('Selecciona el hospital.', 'hosp');
    $i = $db->prepare("INSERT INTO solicitudes (paciente, sangre, hospital_id, zona, cant, urg, tel, estado, ampliado) VALUES (?,?,?,?,?,?,?,'pendiente',0)");
    $i->execute([$paciente, $sangre, $h['id'], $h['zona'], $cant, $urg, $tel]);
    responder(['ok' => true, 'id' => (string)$db->lastInsertId()]);
}

if ($accion === 'confirmar') {
    $s = buscar($db, (int)($d['id'] ?? 0));
    if ($s['estado'] === 'confirmada') fallo('Esta solicitud ya fue confirmada.');
    $sangre = $s['sangre'];
    if ($sangre === '?') {
        $sangre = $d['sangre'] ?? '';
        if (!in_array($sangre, $TIPOS, true)) fallo('Elige el tipo de sangre.', 'sangre');
    }
    $c = donantesCompatibles($db, $sangre);
    usort($c, function ($a, $b) use ($s) {          // primero la misma zona
        return ($a['zona'] === $s['zona'] ? 0 : 1) <=> ($b['zona'] === $s['zona'] ? 0 : 1);
    });
    $ampliado = 0;
    if ($s['urg'] === 'ahora') {                    // urgente: solo la misma zona
        $mismaZona = array_values(array_filter($c, function ($x) use ($s) { return $x['zona'] === $s['zona']; }));
        if ($mismaZona) $c = $mismaZona; else $ampliado = 1;
    }
    $c = array_slice($c, 0, (int)$s['cant'] * 3);
    $db->beginTransaction();
    $ins = $db->prepare('INSERT INTO avisos (solicitud_id, donante_id) VALUES (?, ?)');
    foreach ($c as $x) $ins->execute([$s['id'], $x['id']]);
    $db->prepare("UPDATE solicitudes SET estado='confirmada', sangre=?, ampliado=? WHERE id=?")->execute([$sangre, $ampliado, $s['id']]);
    $db->commit();
    responder(['ok' => true, 'avisos' => count($c)]);
}

if ($accion === 'ampliar') {
    $s = buscar($db, (int)($d['id'] ?? 0));
    if ($s['estado'] !== 'confirmada') fallo('Primero confirma la solicitud.');
    $ya = array_map('intval', array_column($db->query('SELECT donante_id FROM avisos WHERE solicitud_id = ' . (int)$s['id'])->fetchAll(), 'donante_id'));
    $nuevos = donantesCompatibles($db, $s['sangre'], $ya);
    $ins = $db->prepare('INSERT INTO avisos (solicitud_id, donante_id) VALUES (?, ?)');
    foreach ($nuevos as $x) $ins->execute([$s['id'], $x['id']]);
    $db->prepare('UPDATE solicitudes SET ampliado=1 WHERE id=?')->execute([$s['id']]);
    responder(['ok' => true, 'avisos' => count($nuevos)]);
}
fallo('Acción no válida.');
