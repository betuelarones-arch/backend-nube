// ============================================================
// index.js — Lambda Entrypoint
// Router HTTP interno para API Gateway Proxy Integration
// Registro Cloud Innovation Day
// ============================================================
const estudiantesController = require('./controllers/estudiantes.controller');

/**
 * Handler principal de AWS Lambda.
 * Recibe el evento de API Gateway (Proxy Integration) y
 * enruta la solicitud al controlador correspondiente según
 * el método HTTP y la ruta.
 *
 * @param {Object} event - Evento de API Gateway Lambda Proxy
 * @returns {Promise<Object>} Respuesta HTTP formateada
 */
exports.handler = async (event) => {
  console.log('Evento recibido:', JSON.stringify({ method: event.httpMethod, path: event.path, body: event.body }));

  try {
    // Extraer método HTTP y ruta base (sin stage prefix)
    const method = event.httpMethod;
    const path = event.path;

    // ============================================================
    // Manejo de CORS preflight (OPTIONS)
    // ============================================================
    if (method === 'OPTIONS') {
      return {
        statusCode: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
        body: '',
      };
    }

    // ============================================================
    // Ruteo interno basado en método + ruta
    // ============================================================

    // POST /estudiantes — Crear estudiante
    if (method === 'POST' && path === '/estudiantes') {
      return await estudiantesController.crear(event);
    }

    // GET /estudiantes — Listar todos
    if (method === 'GET' && path === '/estudiantes') {
      return await estudiantesController.listar();
    }

    // GET /estudiantes/{id} — Obtener por ID
    if (method === 'GET' && path.startsWith('/estudiantes/')) {
      // Extraer el ID de la ruta: /estudiantes/{id}
      const id = path.split('/')[2];
      event.pathParameters = event.pathParameters || {};
      event.pathParameters.id = id;
      return await estudiantesController.obtenerPorId(event);
    }

    // DELETE /estudiantes/{id} — Eliminar por ID
    if (method === 'DELETE' && path.startsWith('/estudiantes/')) {
      const id = path.split('/')[2];
      event.pathParameters = event.pathParameters || {};
      event.pathParameters.id = id;
      return await estudiantesController.eliminar(event);
    }

    // ============================================================
    // Ruta no encontrada (404)
    // ============================================================
    return {
      statusCode: 404,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: `Ruta no encontrada: ${method} ${path}` }),
    };
  } catch (error) {
    console.error('Error no controlado en handler:', error);
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: 'Error interno del servidor' }),
    };
  }
};
