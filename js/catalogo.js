// =========================================================================
// 1. REFERENCIAS AL HTML (DOM)
// "document" representa tu página HTML entera convertida en objetos.
// Usamos "const" (parecido a "final" en Java) porque estas variables
// siempre van a apuntar a los mismos elementos de la página.
// =========================================================================

// querySelectorAll devuelve una lista (similar a un Array/List) con TODOS
// los elementos que cumplan ese selector CSS.
const botonesCategoria = document.querySelectorAll('[data-filtro="categoria"]');
const botonesTemporada = document.querySelectorAll('[data-filtro="temporada"]');
const tarjetas = document.querySelectorAll(".tarjeta[data-categoria]");

// getElementById busca un único elemento por su atributo id="..."
const contador = document.getElementById("contador-productos");
const sinResultados = document.getElementById("sin-resultados");

// =========================================================================
// 2. ESTADO DE LOS FILTROS
// Usamos "let" (variable normal que SÍ va a cambiar de valor).
// En JS no hace falta poner "String" delante; el tipo se deduce solo.
// =========================================================================
let categoriaActiva = "todas";
let temporadaActiva = "todas";

// =========================================================================
// 3. FUNCIONES
// Tampoco llevan tipo de retorno ("void", "int"...) ni tipos en parámetros.
// =========================================================================

// Marca qué botón está pulsado y desmarca el resto (cambia aria-pressed)
function actualizarBotones(listaBotones, valorActivo) {
  // forEach recorre la lista igual que un bucle for-each en Java.
  // "(boton) => { ... }" es una función flecha, el equivalente a una lambda "->" en Java.
  listaBotones.forEach((boton) => {
    // boton.dataset.valor lee el atributo HTML data-valor="..."
    // "===" compara valor y tipo (para Strings equivale al .equals() de Java).
    const estaActivo = boton.dataset.valor === valorActivo;

    // Modifica el atributo del HTML; el CSS reacciona automáticamente a esto.
    boton.setAttribute("aria-pressed", estaActivo);
  });
}

// Recorre las 12 tarjetas y decide cuáles se ven y cuáles se ocultan
function aplicarFiltros() {
  let visibles = 0;

  tarjetas.forEach((tarjeta) => {
    // Comprueba si la tarjeta encaja con la categoría seleccionada
    const coincideCategoria =
      categoriaActiva === "todas" ||
      tarjeta.dataset.categoria === categoriaActiva;

    // Comprueba si la tarjeta encaja con la temporada seleccionada
    const coincideTemporada =
      temporadaActiva === "todas" ||
      tarjeta.dataset.temporada === temporadaActiva;

    // Solo se muestra si cumple LAS DOS condiciones a la vez (AND lógico)
    const mostrar = coincideCategoria && coincideTemporada;

    // Propiedad booleana nativa del HTML: si hidden es true, la etiqueta desaparece.
    // Si mostrar es true -> !mostrar es false -> no está oculta (se ve).
    tarjeta.hidden = !mostrar;

    if (mostrar) {
      visibles++;
    }
  });

  // Las comillas invertidas `...` permiten incrustar variables con ${...}
  // (como un String.format() o concatenar con "+" en Java).
  contador.textContent = `Mostrando ${visibles} de ${tarjetas.length} productos`;

  // Si hay más de 0 visibles, oculta el mensaje de "sin resultados".
  // Si visibles es 0 -> (0 > 0) es false -> hidden = false -> el aviso se muestra.
  sinResultados.hidden = visibles > 0;
}

// =========================================================================
// 4. EVENTOS (ESCUCHAR CLICS)
// addEventListener es como un ActionListener en Java: registra qué código
// debe ejecutarse cada vez que el usuario haga "click" en ese botón.
// =========================================================================

botonesCategoria.forEach((boton) => {
  boton.addEventListener("click", () => {
    categoriaActiva = boton.dataset.valor; // 1. Guardamos la nueva categoría
    actualizarBotones(botonesCategoria, categoriaActiva); // 2. Pintamos el botón activo
    aplicarFiltros(); // 3. Recalculamos qué tarjetas se ven
  });
});

botonesTemporada.forEach((boton) => {
  boton.addEventListener("click", () => {
    temporadaActiva = boton.dataset.valor;
    actualizarBotones(botonesTemporada, temporadaActiva);
    aplicarFiltros();
  });
});
