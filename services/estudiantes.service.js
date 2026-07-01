// ============================================================
// services/estudiantes.service.js
// Capa de acceso a datos (DynamoDB) para estudiantes
// ============================================================
const { PutCommand, GetCommand, ScanCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const { docClient, TABLE_NAME } = require('../config/dynamo');

/**
 * Crea un nuevo estudiante en DynamoDB.
 * @param {Object} data - Datos del estudiante (nombres, apellidos, correo, carrera, ciclo)
 * @returns {Promise<Object>} Estudiante creado con su id y fechaRegistro
 */
const crearEstudiante = async (data) => {
  const id = uuidv4();
  const fechaRegistro = new Date().toISOString();

  const estudiante = {
    id,
    nombres: data.nombres,
    apellidos: data.apellidos,
    correo: data.correo,
    carrera: data.carrera,
    ciclo: data.ciclo,
    fechaRegistro,
  };

  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: estudiante,
    // Condición: el id no debe existir (seguridad por UUID)
    ConditionExpression: 'attribute_not_exists(id)',
  });

  await docClient.send(command);
  return estudiante;
};

/**
 * Obtiene todos los estudiantes registrados.
 * @returns {Promise<Array>} Lista de estudiantes
 */
const listarEstudiantes = async () => {
  const command = new ScanCommand({
    TableName: TABLE_NAME,
  });

  const response = await docClient.send(command);
  return response.Items || [];
};

/**
 * Obtiene un estudiante por su ID.
 * @param {string} id - Identificador único del estudiante
 * @returns {Promise<Object|null>} Estudiante encontrado o null
 */
const obtenerEstudiantePorId = async (id) => {
  const command = new GetCommand({
    TableName: TABLE_NAME,
    Key: { id },
  });

  const response = await docClient.send(command);
  return response.Item || null;
};

/**
 * Elimina un estudiante por su ID.
 * @param {string} id - Identificador único del estudiante
 * @returns {Promise<boolean>} true si se eliminó, false si no existía
 */
const eliminarEstudiante = async (id) => {
  const command = new DeleteCommand({
    TableName: TABLE_NAME,
    Key: { id },
    // Retornar el item antes de eliminar para verificar existencia
    ReturnValues: 'ALL_OLD',
  });

  const response = await docClient.send(command);
  // Si no existía el item, Attributes es undefined
  return response.Attributes !== undefined;
};

module.exports = {
  crearEstudiante,
  listarEstudiantes,
  obtenerEstudiantePorId,
  eliminarEstudiante,
};
