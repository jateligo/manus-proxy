<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, API_KEY");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["error" => "Método não permitido"]);
    exit;
}

$apiKey = "sk-WopT77vRnYPIl_1z13Q-wYRp7wLuWnzqIQGvnt5Bafa5z5L7L3ZhI2o-4aJ_z616RekBWfx0zve16GBDhw-_qoeKHOGS"; // 🔑 coloque aqui sua chave Manus real

if (empty($apiKey)) {
    http_response_code(401);
    echo json_encode(["error" => "API key não configurada"]);
    exit;
}

// Lê o corpo da requisição
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Prepara requisição para Manus API
$ch = curl_init("https://api.manus.im/v1/tasks");
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($data),
    CURLOPT_HTTPHEADER => [
        "Content-Type: application/json",
        "API_KEY: $apiKey"
    ]
]);

$response = curl_exec($ch);
if (curl_errno($ch)) {
    echo json_encode(["error" => "Erro cURL: " . curl_error($ch)]);
    exit;
}
curl_close($ch);

echo $response;
?>
