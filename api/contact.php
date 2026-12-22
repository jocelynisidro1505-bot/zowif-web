<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

// Solo aceptar peticiones POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido.',
    ]);
    exit;
}

// Leer cuerpo JSON
$rawBody = file_get_contents('php://input');
$input = json_decode($rawBody ?: '', true);

if (!is_array($input)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Formato de solicitud inválido.',
    ]);
    exit;
}

// Honeypot: si viene lleno, simular éxito y bloquear silenciosamente
$honeypot = trim((string) ($input['website'] ?? ''));
if ($honeypot !== '') {
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Mensaje recibido.',
    ]);
    exit;
}

// Función para prevenir inyección de cabeceras de correo
function cleanHeaderValue(string $value): string {
    return trim(str_replace(["\r", "\n", "%0a", "%0d"], '', $value));
}

$nombre          = cleanHeaderValue((string) ($input['nombre'] ?? ''));
$correo          = cleanHeaderValue((string) ($input['correo'] ?? ''));
$telefonoEmpresa = cleanHeaderValue((string) ($input['telefono_empresa'] ?? ''));
$area            = cleanHeaderValue((string) ($input['area'] ?? 'Otro'));
$mensaje         = trim((string) ($input['mensaje'] ?? ''));

$areasPermitidas = [
    'Tecnología',
    'Servidores',
    'Redes de Telecomunicaciones',
    'Licencias de Software',
    'Otro',
];

if (!in_array($area, $areasPermitidas, true)) {
    $area = 'Otro';
}

// Validación en servidor
$errores = [];
if (mb_strlen($nombre) < 3 || mb_strlen($nombre) > 100) {
    $errores[] = 'Nombre inválido.';
}
if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || mb_strlen($correo) > 120) {
    $errores[] = 'Correo electrónico inválido.';
}
if (mb_strlen($telefonoEmpresa) > 120) {
    $errores[] = 'Teléfono / Empresa demasiado largo.';
}
if (mb_strlen($mensaje) < 10 || mb_strlen($mensaje) > 1000) {
    $errores[] = 'El mensaje debe tener entre 10 y 1000 caracteres.';
}

if (!empty($errores)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => implode(' ', $errores),
    ]);
    exit;
}

// Cargar configuración SMTP
$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error de configuración en el servidor.',
    ]);
    exit;
}
$config = require $configPath;

// Cargar PHPMailer (soporta instalación vía Composer o carpeta manual api/PHPMailer)
$composerAutoload = dirname(__DIR__) . '/vendor/autoload.php';
$manualPath = __DIR__ . '/PHPMailer/src/PHPMailer.php';

if (file_exists($composerAutoload)) {
    require_once $composerAutoload;
} elseif (file_exists($manualPath)) {
    require_once __DIR__ . '/PHPMailer/src/Exception.php';
    require_once __DIR__ . '/PHPMailer/src/PHPMailer.php';
    require_once __DIR__ . '/PHPMailer/src/SMTP.php';
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'PHPMailer no está instalado en el servidor.',
    ]);
    exit;
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Sanitizar para plantilla HTML (prevención XSS)
$safeNombre   = htmlspecialchars($nombre, ENT_QUOTES, 'UTF-8');
$safeCorreo   = htmlspecialchars($correo, ENT_QUOTES, 'UTF-8');
$safeTelEmp   = htmlspecialchars($telefonoEmpresa !== '' ? $telefonoEmpresa : 'No especificado', ENT_QUOTES, 'UTF-8');
$safeArea     = htmlspecialchars($area, ENT_QUOTES, 'UTF-8');
$safeMensaje  = nl2br(htmlspecialchars($mensaje, ENT_QUOTES, 'UTF-8'));

date_default_timezone_set('America/Mexico_City');
$fechaEnvio = date('d/m/Y H:i:s');

$htmlBody = "
<!DOCTYPE html>
<html lang='es'>
<head><meta charset='UTF-8'></head>
<body style='font-family: Arial, sans-serif; color: #1a2433; background-color: #f4f7fa; padding: 20px;'>
  <div style='max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #dce4ee; border-radius: 8px; overflow: hidden;'>
    <div style='background: #0f2942; color: #ffffff; padding: 20px;'>
      <h2 style='margin: 0; font-size: 18px;'>Nuevo mensaje de contacto — ZOWIF Innovations</h2>
    </div>
    <div style='padding: 24px;'>
      <p style='margin-top: 0;'>Se ha recibido una nueva solicitud desde <strong>zowif.com.mx</strong>:</p>
      <table style='width: 100%; border-collapse: collapse; margin: 16px 0;'>
        <tr>
          <td style='padding: 8px; border-bottom: 1px solid #eee; font-weight: bold; width: 35%;'>Nombre:</td>
          <td style='padding: 8px; border-bottom: 1px solid #eee;'>{$safeNombre}</td>
        </tr>
        <tr>
          <td style='padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;'>Correo:</td>
          <td style='padding: 8px; border-bottom: 1px solid #eee;'><a href='mailto:{$safeCorreo}'>{$safeCorreo}</a></td>
        </tr>
        <tr>
          <td style='padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;'>Teléfono / Empresa:</td>
          <td style='padding: 8px; border-bottom: 1px solid #eee;'>{$safeTelEmp}</td>
        </tr>
        <tr>
          <td style='padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;'>Área de Interés:</td>
          <td style='padding: 8px; border-bottom: 1px solid #eee;'>{$safeArea}</td>
        </tr>
        <tr>
          <td style='padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;'>Fecha y hora:</td>
          <td style='padding: 8px; border-bottom: 1px solid #eee;'>{$fechaEnvio} (CDMX)</td>
        </tr>
      </table>
      <div style='background: #f4f7fa; padding: 14px; border-radius: 6px;'>
        <strong>Mensaje:</strong><br><br>
        {$safeMensaje}
      </div>
    </div>
  </div>
</body>
</html>
";

$plainBody = "Nuevo mensaje de contacto — ZOWIF Innovations\n"
    . "Nombre: {$nombre}\n"
    . "Correo: {$correo}\n"
    . "Teléfono / Empresa: " . ($telefonoEmpresa !== '' ? $telefonoEmpresa : 'No especificado') . "\n"
    . "Área de Interés: {$area}\n"
    . "Fecha y hora: {$fechaEnvio} (CDMX)\n\n"
    . "Mensaje:\n{$mensaje}\n";

try {
    $mail = new PHPMailer(true);
    $mail->CharSet = 'UTF-8';

    // Configuración SMTP
    $mail->isSMTP();
    $mail->Host       = $config['smtp_host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $config['smtp_user'];
    $mail->Password   = $config['smtp_pass'];
    $mail->Port       = (int) $config['smtp_port'];
    $mail->SMTPSecure = ($config['smtp_encryption'] === 'tls')
        ? PHPMailer::ENCRYPTION_STARTTLS
        : PHPMailer::ENCRYPTION_SMTPS;

    // Remitente, destinatarios y Reply-To
    $mail->setFrom($config['smtp_user'], $config['from_name']);
    foreach ($config['recipients'] as $recipient) {
        $mail->addAddress($recipient);
    }
    $mail->addReplyTo($correo, $nombre);

    // Contenido
    $mail->isHTML(true);
    $mail->Subject = "Contacto Web [{$area}] — {$nombre}";
    $mail->Body    = $htmlBody;
    $mail->AltBody = $plainBody;

    $mail->send();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Tu mensaje fue enviado correctamente.',
    ]);
} catch (Exception $e) {
    error_log('Error PHPMailer ZOWIF: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'No se pudo enviar el correo en este momento.',
    ]);
}