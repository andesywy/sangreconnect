<?php
/* Devuelve todo lo que la pantalla necesita: zonas, hospitales, donantes, solicitudes y avisos.
   Los datos privados del donante (nombre, teléfono...) solo salen si eres administrador,
   si eres ese donante (token) o si el donante aceptó ayudar en una solicitud. */
require 'config.php';
global $URG;
$me  = (int)($_GET['me'] ?? 0);
$tok = $_GET['token'] ?? '';
$admin = esAdmin();

$zonas = listaZonas($db);
$hospitales = [];
foreach ($db->query('SELECT nombre, zona FROM hospitales ORDER BY id') as $h) $hospitales[] = [$h['nombre'], $h['zona']];

$donors = [];
foreach ($db->query('SELECT * FROM donantes ORDER BY id') as $d) {
    $esMio = $me && (int)$d['id'] === $me && $tok !== '' && hash_equals((string)$d['token'], $tok);
    $x = ['id' => (string)$d['id'], 'sangre' => $d['sangre'], 'zona' => $d['zona']];
    if ($admin || $esMio) {
        $x += ['nombre' => $d['nombre'], 'tel' => $d['tel'], 'nac' => $d['nac'] ?: '',
               'dias' => $d['dias'] === '' || $d['dias'] === null ? [] : explode(',', $d['dias']),
               'hora' => $d['hora'] ?: ''];
    }
    $donors[] = $x;
}

$reqs = [];
$sql = 'SELECT s.*, h.nombre AS hospital FROM solicitudes s JOIN hospitales h ON h.id = s.hospital_id ORDER BY s.id';
foreach ($db->query($sql) as $s) {
    $av = [];
    $q = $db->prepare('SELECT a.donante_id, a.resp, d.nombre, d.tel, d.sangre, d.zona FROM avisos a JOIN donantes d ON d.id = a.donante_id WHERE a.solicitud_id = ? ORDER BY a.id');
    $q->execute([$s['id']]);
    foreach ($q->fetchAll() as $a) {
        $o = ['d' => (string)$a['donante_id'], 'resp' => $a['resp'] ?: null, 'sangre' => $a['sangre'], 'zona' => $a['zona']];
        if ($a['resp'] === 'si') { $o['nombre'] = $a['nombre']; $o['tel'] = $a['tel']; }
        $av[] = $o;
    }
    $reqs[] = ['id' => (string)$s['id'], 'paciente' => $s['paciente'], 'sangre' => $s['sangre'], 'hospital' => $s['hospital'],
               'zona' => $s['zona'], 'cant' => (int)$s['cant'], 'urg' => $s['urg'], 'fecha' => $URG[$s['urg']],
               'tel' => $s['tel'], 'estado' => $s['estado'], 'ampliado' => (bool)$s['ampliado'], 'avisos' => $av];
}
responder(['zonas' => $zonas, 'hospitales' => $hospitales, 'donors' => $donors, 'reqs' => $reqs, 'admin' => $admin]);
