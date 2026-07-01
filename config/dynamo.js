// ============================================================
// config/dynamo.js
// Configuración del cliente DynamoDB usando AWS SDK v3
// ============================================================
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');

// Nombre de la tabla DynamoDB
const TABLE_NAME = process.env.TABLE_NAME || 'EstudiantesEvento';

// Región por defecto (se puede sobrescribir con variable de entorno)
const REGION = process.env.AWS_REGION || 'us-east-1';

// Crear cliente DynamoDB nativo
const client = new DynamoDBClient({
  region: REGION,
  // En Lambda, las credenciales se obtienen automáticamente del rol IAM
});

// Envolver con DocumentClient para trabajar con objetos JS nativos
// (serializa/deserializa automáticamente tipos de DynamoDB)
const docClient = DynamoDBDocumentClient.from(client);

module.exports = {
  docClient,
  TABLE_NAME,
};
