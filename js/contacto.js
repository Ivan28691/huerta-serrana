// =========================================================================
// 1. REFERENCIAS AL HTML (DOM)
// =========================================================================
const formulario = document.getElementById("formulario-contacto");
const cajaResumen = document.getElementById("resumen-envio");

const resumenNombre = document.getElementById("resumen-nombre");
const resumenCorreo = document.getElementById("resumen-correo");
const resumenTelefono = document.getElementById("resumen-telefono");
const resumenCesta = document.getElementById("resumen-cesta");
const resumenComentarios = document.getElementById("resumen-comentarios");

// =========================================================================
// 2. DICCIONARIO DE CESTAS
// =========================================================================
const NOMBRES_CESTA = {
  pareja: "Cesta Pareja (38 € / mes)",
  familia: "Cesta Familia (62 € / mes)",
  despensa: "Cesta Despensa (45 € / mes)",
};

// =========================================================================
// 3. EVENTO DE ENVÍO ("submit") CON PETICIÓN AL SERVIDOR (fetch)
// Marcamos la función como "async" para poder usar "await fetch(...)"
// =========================================================================
formulario.addEventListener("submit", async (evento) => {
  // Importante: preventDefault() siempre al principio antes de cualquier await
  evento.preventDefault();

  const datos = new FormData(formulario);

  const nombre = datos.get("nombre").trim();
  const correo = datos.get("correo").trim();
  const telefono = datos.get("telefono").trim();
  const cestaCodigo = datos.get("cesta");
  const comentarios = datos.get("comentarios").trim();

  // Montamos el objeto que enviaremos como JSON al servidor Node.js
  const solicitud = {
    nombre,
    correo,
    telefono,
    cesta: cestaCodigo,
    comentarios,
  };

  // Intentamos enviarlo a nuestro servidor Node (POST /api/solicitudes).
  // fetch() es el equivalente en navegador al HttpClient de Java.
  try {
    const respuesta = await fetch("/api/solicitudes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(solicitud),
    });

    if (respuesta.ok) {
      const resultado = await respuesta.json();
      console.log("Guardado en el servidor Node:", resultado.solicitud);
    } else {
      // Si abres la web en GitHub Pages o Live Server, /api/solicitudes no existe (404/405)
      console.info(
        "Modo estático sin servidor Node: mostrando solo resumen local."
      );
    }
  } catch (error) {
    console.info("Sin conexión con el backend: mostrando solo resumen local.");
  }

  // Pintamos el resumen en pantalla igualmente
  const cestaTexto = NOMBRES_CESTA[cestaCodigo] || cestaCodigo;

  resumenNombre.textContent = nombre;
  resumenCorreo.textContent = correo;
  resumenTelefono.textContent = telefono;
  resumenCesta.textContent = cestaTexto;
  resumenComentarios.textContent =
    comentarios !== "" ? comentarios : "Sin comentarios adicionales";

  cajaResumen.hidden = false;
  cajaResumen.scrollIntoView({ behavior: "smooth", block: "nearest" });
  formulario.reset();
});