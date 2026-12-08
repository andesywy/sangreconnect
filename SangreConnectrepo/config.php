<?php
/* SangreConnect - conexión a la base de datos y funciones comunes.
   Con XAMPP: usuario root y contraseña vacía (la configuración por defecto). */
session_start();
header('Content-Type: application/json; charset=utf-8');

const ADMIN_CODE = '1234';              // código de demostración del administrador
$dsnPrueba = getenv('SC_DSN');           // solo se usa en pruebas automáticas
$dsn  = $dsnPrueba ?: 'mysql:host=localhost;dbname=sangreconnect;charset=utf8mb4';
$user = $dsnPrueba ? null : 'root';
$pass = $dsnPrueba ? null : '';

try {
    $db = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'No se pudo conectar a la base de datos. Revisa que MySQL esté encendido en XAMPP y que importaste BD.sql en phpMyAdmin.']);
    exit;
}

$TIPOS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
$COMP  = [   // de quién puede recibir cada tipo
    'A+' => ['A+', 'A-', 'O+', 'O-'], 'A-' => ['A-', 'O-'],
    'B+' => ['B+', 'B-', 'O+', 'O-'], 'B-' => ['B-', 'O-'],
    'AB+' => ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    'AB-' => ['A-', 'B-', 'AB-', 'O-'], 'O+' => ['O+', 'O-'], 'O-' => ['O-'],
];
$HORAS = ['Mañana (8 am a 12 pm)', 'Tarde (12 a 4 pm)', 'Noche (4 a 8 pm)'];
$DIAS  = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
$URG   = ['ahora' => 'Lo antes posible (próximas 6 horas)', 'hoy' => 'Hoy', 'pronto' => 'En 2 o 3 días'];

function entrada() {
    $j = json_decode(file_get_contents('php://input'), true);
    return is_array($j) ? $j : [];
}
function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}
function fallo($mensaje, $campo = null, $codigo = 400) {
    responder(['error' => $mensaje, 'campo' => $campo], $codigo);
}
function esAdmin() { return !empty($_SESSION['admin']); }
function soloAdmin() { if (!esAdmin()) fallo('Necesitas entrar como administrador.', null, 403); }
function edadDe($fecha) {
    try { return (new DateTime($fecha))->diff(new DateTime('today'))->y; } catch (Exception $e) { return -1; }
}
function listaZonas($db) {
    return array_column($db->query('SELECT nombre FROM zonas ORDER BY id')->fetchAll(), 'nombre');
}

/* Valida los datos de un donante. $esNuevo exige fecha de nacimiento mayor de 18 años y aviso de privacidad. */
function validarDonante($db, $d, $esNuevo, $idActual = 0) {
    global $TIPOS, $HORAS, $DIAS;
    $nombre = trim($d['nombre'] ?? '');
    $tel    = trim($d['tel'] ?? '');
    $sangre = $d['sangre'] ?? '';
    $zona   = $d['zona'] ?? '';
    $hora   = $d['hora'] ?? '';
    $dias   = is_array($d['dias'] ?? null) ? $d['dias'] : [];
    $nac    = trim($d['nac'] ?? '');
    if ($nombre === '' || mb_strlen($nombre) > 80) fallo('Escribe tu nombre completo.', 'nombre');
    if (!preg_match('/^[\p{L}\s.\'-]+$/u', $nombre)) fallo('Escribe solo letras', 'nombre');
    if (!preg_match('/^\d{10}$/', $tel)) fallo('Escribe 10 dígitos, solo números', 'tel');
    if (!in_array($sangre, $TIPOS, true)) fallo('Elige un tipo de sangre válido.', 'sangre');
    if (!in_array($zona, listaZonas($db), true)) fallo('Elige una zona válida.', 'zona');
    if ($hora !== '' && !in_array($hora, $HORAS, true)) fallo('Elige un horario válido.', 'hora');
    $dias = array_values(array_intersect($DIAS, $dias));
    if ($esNuevo) {
        if (!$nac) fallo('Este campo es obligatorio', 'nac');
        if (edadDe($nac) < 18) fallo('Solo pueden registrarse mayores de 18 años', 'nac');
        if (empty($d['privacidad'])) fallo('Debes aceptar el aviso de privacidad', 'priv');
        if (!$dias) fallo('Elige al menos un día', 'dias');
        if ($hora === '') fallo('Este campo es obligatorio', 'hora');
    } elseif ($nac !== '' && edadDe($nac) < 18) {
        fallo('Solo pueden registrarse mayores de 18 años', 'nac');
    }
    $q = $db->prepare('SELECT id FROM donantes WHERE tel = ? AND id <> ?');
    $q->execute([$tel, $idActual]);
    if ($q->fetch()) fallo('Este teléfono ya está registrado', 'tel');
    return ['nombre' => $nombre, 'tel' => $tel, 'sangre' => $sangre, 'zona' => $zona,
            'hora' => $hora, 'dias' => implode(',', $dias), 'nac' => $nac ?: null];
}
