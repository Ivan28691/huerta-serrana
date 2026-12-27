// =========================================================================
// 1. IMPORTACIÓN DE MÓDULOS NATIVOS DE NODE
// "require(...)" equivale al "import" de Java.
// Estos tres módulos ya vienen instalados con Node.js (no hace falta npm).
// =========================================================================
const http = require("node:http"); // Para crear el servidor web (HTTP)
const fs = require("node:fs/promises"); // Para leer y escribir archivos (como java.nio.file.Files)
const path = require("node:path"); // Para construir rutas de archivo válidas en Windows/Linux

const PUERTO = 3000;
// __dirname es una variable automática de Node con la ruta absoluta de esta carpeta
const CARPETA_BASE = __dirname;
const ARCHIVO_SOLICITUDES = path.join(CARPETA_BASE, "solicitudes.json");

// Mapa de extensiones -> Content-Type (equivalente a un Map<String, String> en Java).
// Le dice al navegador si le estamos enviando HTML, CSS, JS o JSON.
const TIPOS_MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

// =========================================================================
// 2. FUNCIONES AUXILIARES PARA GUARDAR Y LEER SOLICITUDES
// "async" indica que la función hace operaciones de entrada/salida (disco/red)
// sin bloquear el servidor. "await" espera el resultado de esa operación.
// =========================================================================

// Lee el array de solicitudes desde solicitudes.json (si aún no existe, devuelve [])
async function leerSolicitudes() {
  try {
    const texto = await fs.readFile(ARCHIVO_SOLICITUDES, "utf-8");
    return JSON.parse(texto); // Convierte texto JSON en un Array de objetos JS
  } catch (error) {
    // ENOENT = el archivo todavía no existe (primer envío)
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

// Guarda una nueva solicitud al final de solicitudes.json
async function guardarSolicitud(nuevaSolicitud) {
  const lista = await leerSolicitudes();
  lista.push(nuevaSolicitud); // Equivalente a lista.add(...) en Java

  // JSON.stringify(dato, null, 2) convierte el Array a texto JSON bonito con sangría de 2 espacios
  await fs.writeFile(
    ARCHIVO_SOLICITUDES,
    JSON.stringify(lista, null, 2),
    "utf-8"
  );
}

// =========================================================================
// 3. CREACIÓN DEL SERVIDOR HTTP
// Esta función se ejecuta cada vez que el navegador hace una petición:
// - req (request): lo que pide el navegador (método GET/POST, URL, datos...)
// - res (response): lo que le vamos a responder (código 200/201/404, cabeceras, contenido)
// =========================================================================
const servidor = http.createServer(async (req, res) => {
  // Sacamos la ruta limpia ignorando parámetros como ?nombre=...
  const url = new URL(req.url, `http://localhost:${PUERTO}`);
  const ruta = url.pathname;

  // Log en terminal para ver cada petición que entra
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${ruta}`);

  // -----------------------------------------------------------------------
  // RUTA API 1: POST /api/solicitudes -> Recibe un formulario y lo guarda
  // -----------------------------------------------------------------------
  if (req.method === "POST" && ruta === "/api/solicitudes") {
    try {
      // Los datos POST llegan por red en pequeños trozos ("chunks").
      // Este bucle los va juntando en un único String.
      let cuerpo = "";
      for await (const trozo of req) {
        cuerpo += trozo;
      }

      const datos = JSON.parse(cuerpo);

      // Validación en servidor (nunca hay que fiarse solo del HTML del navegador)
      if (!datos.nombre || !datos.correo || !datos.telefono || !datos.cesta) {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(
          JSON.stringify({ ok: false, error: "Faltan campos obligatorios." })
        );
        return;
      }

      // Creamos el objeto final añadiendo un ID único y la fecha/hora actual
      const registro = {
        id: Date.now(),
        fecha: new Date().toISOString(),
        nombre: datos.nombre,
        correo: datos.correo,
        telefono: datos.telefono,
        cesta: datos.cesta,
        comentarios: datos.comentarios || "",
      };

      await guardarSolicitud(registro);

      // Imprimimos el pedido bien visible en tu terminal
      console.log("==> NUEVA SOLICITUD GUARDADA:", registro);

      // Código HTTP 201 = "Created" (recurso creado correctamente)
      res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, solicitud: registro }));
    } catch (error) {
      console.error("Error procesando la solicitud:", error);
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: "JSON inválido." }));
    }
    return;
  }

  // -----------------------------------------------------------------------
  // RUTA API 2: GET /api/solicitudes -> Devuelve todas las guardadas en JSON
  // -----------------------------------------------------------------------
  if (req.method === "GET" && ruta === "/api/solicitudes") {
    const lista = await leerSolicitudes();
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(lista, null, 2));
    return;
  }

  // -----------------------------------------------------------------------
  // ARCHIVOS ESTÁTICOS: sirve tus HTML, CSS y JS igual que http-server,
  // pero SIN caché para que no vuelva a pasar lo del puerto 8080
  // -----------------------------------------------------------------------
  if (req.method === "GET") {
    const rutaRelativa = ruta === "/" ? "index.html" : ruta.slice(1);
    const rutaArchivo = path.resolve(CARPETA_BASE, rutaRelativa);

    // Seguridad: impide que alguien pida archivos fuera de tu proyecto (ej. ../../)
    if (!rutaArchivo.startsWith(CARPETA_BASE + path.sep)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Acceso denegado");
      return;
    }

    try {
      const contenido = await fs.readFile(rutaArchivo);
      const extension = path.extname(rutaArchivo).toLowerCase();
      const tipoMime = TIPOS_MIME[extension] || "application/octet-stream";

      res.writeHead(200, {
        "Content-Type": tipoMime,
        "Cache-Control": "no-store", // Desactiva la caché en desarrollo
      });
      res.end(contenido);
    } catch (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 - Archivo no encontrado");
    }
    return;
  }

  res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Método no permitido");
});

// =========================================================================
// 4. ARRANCAR EL SERVIDOR
// =========================================================================
servidor.listen(PUERTO, () => {
  console.log(`Servidor de Huerta Serrana activo en http://localhost:${PUERTO}`);
  console.log(`Ver pedidos guardados en http://localhost:${PUERTO}/api/solicitudes`);
  console.log("Pulsa Ctrl + C para detenerlo.");
});