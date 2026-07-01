// ============================================================
// controllers/estudiantes.controller.js
// Capa de controladores HTTP para estudiantes
// Maneja la lógica de request/response para cada endpoint
// ============================================================
const estudiantesService = require('../services/estudiantes.service');

/**
 * Construye una respuesta HTTP estándar para API Gateway Proxy.
 * @param {number} statusCode - Código HTTP
 * @param {Object|string} body - Cuerpo de la respuesta
 * @returns {Object} Respuesta formateada para API Gateway
 */
const buildResponse = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*', // CORS permitido
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

/**
 * Maneja POST /estudiantes - Crear un nuevo estudiante.
 * @param {Object} event - Evento de API Gateway
 * @returns {Promise<Object>} Respuesta HTTP
 */
const crear = async (event) => {
  try {
    // Validar que el body exista
    if (!event.body) {
      return buildResponse(400, { error: 'El cuerpo de la solicitud es requerido' });
    }

    const data = JSON.parse(event.body);

    // Validar campos obligatorios
    const camposRequeridos = ['nombres', 'apellidos', 'correo', 'carrera', 'ciclo'];
    const camposFaltantes = camposRequeridos.filter((campo) => !data[campo]);

    if (camposFaltantes.length > 0) {
      return buildResponse(400, {
        error: `Campos requeridos faltantes: ${camposFaltantes.join(', ')}`,
      });
    }

    const estudiante = await estudiantesService.crearEstudiante(data);
    return buildResponse(201, estudiante);
  } catch (error) {
    console.error('Error al crear estudiante:', error);
    return buildResponse(500, { error: 'Error interno al crear el estudiante' });
  }
};

/**
 * Maneja GET /estudiantes - Listar todos los estudiantes.
 * @returns {Promise<Object>} Respuesta HTTP
 */
const listar = async () => {
  try {
    const estudiantes = await estudiantesService.listarEstudiantes();
    return buildResponse(200, estudiantes);
  } catch (error) {
    console.error('Error al listar estudiantes:', error);
    return buildResponse(500, { error: 'Error interno al listar estudiantes' });
  }
};

/**
 * Maneja GET /estudiantes/{id} - Obtener un estudiante por ID.
 * @param {Object} event - Evento de API Gateway
 * @returns {Promise<Object>} Respuesta HTTP
 */
const obtenerPorId = async (event) => {
  try {
    // Extraer el ID desde pathParameters (API Gateway Lambda Proxy)
    const id = event.pathParameters?.id;

    if (!id) {
      return buildResponse(400, { error: 'El ID del estudiante es requerido' });
    }

    const estudiante = await estudiantesService.obtenerEstudiantePorId(id);

    if (!estudiante) {
      return buildResponse(404, { error: 'Estudiante no encontrado' });
    }

    return buildResponse(200, estudiante);
  } catch (error) {
    console.error('Error al obtener estudiante:', error);
    return buildResponse(500, { error: 'Error interno al obtener el estudiante' });
  }
};

/**
 * Maneja DELETE /estudiantes/{id} - Eliminar un estudiante por ID.
 * @param {Object} event - Evento de API Gateway
 * @returns {Promise<Object>} Respuesta HTTP
 */
const eliminar = async (event) => {
  try {
    const id = event.pathParameters?.id;

    if (!id) {
      return buildResponse(400, { error: 'El ID del estudiante es requerido' });
    }

    const eliminado = await estudiantesService.eliminarEstudiante(id);

    if (!eliminado) {
      return buildResponse(404, { error: 'Estudiante no encontrado' });
    }

    return buildResponse(200, { mensaje: 'Estudiante eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar estudiante:', error);
    return buildResponse(500, { error: 'Error interno al eliminar el estudiante' });
  }
};

module.exports = {
  crear,
  listar,
  obtenerPorId,
  eliminar,
};
