<?php
// Evitar acceso directo al archivo
if (basename($_SERVER['PHP_SELF']) === basename(__FILE__)) {
    http_response_code(403);
    exit('Acceso denegado');
}

return [
    'smtp_host'       => 'smtp.titan.email',
    'smtp_port'       => 465,
    'smtp_encryption' => 'ssl',
    'smtp_user'       => 'ventas@zowif.com.mx',
    'smtp_pass'       => 'TU_CONTRASEÑA_SMTP_AQUI', // En tu servidor va la real; no la subas a GitHub
    'from_name'       => 'Sitio Web ZOWIF Innovations',
    'recipients'      => [
        'ventas@zowif.com.mx',
        'zowif26@gmail.com',
    ],
];