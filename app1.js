/* ChapasLEÓN - código sencillo.
   Los datos se guardan en el navegador (localStorage), no necesita servidor. */

// ===== 1. DATOS =====
var EXTENSION_FOTOS = ".jpg";   // tipo de tus fotos de la carpeta imagenes (.jpg, .png o .webp)
var NUMERO_YAPE = "987 654 321";            // número de Yape/Plin de la tienda
var CUENTA_BANCO = "BCP 000-00000000-0-00";  // cuenta para transferencias
var formasPago = ["Yape", "Plin", "Transferencia bancaria", "Efectivo contra entrega"];
var NUMERO_WHATSAPP = "51973601242";   // cambia por el número de la tienda (código de país + número, sin +)

var categorias = ["Cerrojos", "Baño", "Dormitorio", "Manijas pesadas", "Manijas livianas", "Manijas semi pesadas", "Manijas interior", "Manijas dormitorio"];
var marcas = ["EVERLEO", "EVERTAN", "LOCCO", "SUPERLEO", "SUPRA DELUXE"];

// Productos de ejemplo (la primera vez que se abre la página)
var productosIniciales = [
  { id: 15, nombre: "Manija bronce-negro pesada LT5803-03 BLACK/AB", categoria: "Manijas pesadas", marca: "EVERLEO", precio: 56, stock: 12, imagen: "2.jpg", descripcion: "Manija pesada para puertas principales, acabado bronce-negro.", material: "Aleación de zinc", medidas: "Largo 16 cm", descuento: 0, destacado: true },
  { id: 16, nombre: "Manija liviana satinada MK200", categoria: "Manijas livianas", marca: "EVERTAN", precio: 28, stock: 20, imagen: "3.jpg" },
  { id: 17, nombre: "Manija semi pesada acero SP300", categoria: "Manijas semi pesadas", marca: "SUPERLEO", precio: 42, stock: 10, imagen: "4.jpg" },
  { id: 18, nombre: "Manija de interior cromada MI10", categoria: "Manijas interior", marca: "EVERTAN", precio: 24, stock: 25, imagen: "5.jpg" },
  { id: 19, nombre: "Manija dormitorio con llave MD40", categoria: "Manijas dormitorio", marca: "SUPERLEO", precio: 38, stock: 3, imagen: "6.jpg" },
  { id: 20, nombre: "Chapa de dormitorio 2 golpes DR500", categoria: "Dormitorio", marca: "SUPRA DELUXE", precio: 65, stock: 9, imagen: "7.jpg", descripcion: "Chapa de dormitorio con 2 golpes y llave.", material: "Acero", medidas: "Estándar para puerta de 4 cm", descuento: 10, destacado: true },
  { id: 21, nombre: "Chapa de dormitorio perilla DR510", categoria: "Dormitorio", marca: "LOCCO", precio: 48, stock: 0, imagen: "8.jpg" },
  { id: 22, nombre: "Chapa de baño con seguro BN300", categoria: "Baño", marca: "EVERTAN", precio: 44, stock: 11, imagen: "10.jpg" },
  { id: 23, nombre: "Cerrojo de sobreponer CJ100", categoria: "Cerrojos", marca: "EVERLEO", precio: 32, stock: 22, imagen: "11.jpg" },
  { id: 24, nombre: "Cerrojo de seguridad doble CJ200", categoria: "Cerrojos", marca: "SUPRA DELUXE", precio: 58, stock: 7, imagen: "12.jpg" }
];

function cargar(nombre, valorInicial) {
  var texto = localStorage.getItem(nombre);
  if (texto == null) {
    return valorInicial;
  }
  return JSON.parse(texto);
}
function guardar(nombre, valor) {
  try {
    localStorage.setItem(nombre, JSON.stringify(valor));
  } catch (error) {
    alert("No hay espacio para guardar. Usa fotos más pequeñas o elimina productos que no uses.");
  }
}

var productos = cargar("productos", productosIniciales);

// Copia las fotos escritas en productosIniciales a los productos ya guardados que aún no tienen foto
for (var k = 0; k < productosIniciales.length; k++) {
  var guardado = buscarProducto(productosIniciales[k].id);
  if (guardado != null && (guardado.imagen == undefined || guardado.imagen == "") && productosIniciales[k].imagen != "") {
    guardado.imagen = productosIniciales[k].imagen;
  }
}
guardar("productos", productos);
var usuarios = cargar("usuarios", []);
var usuario = cargar("usuario", null);   // usuario que inició sesión
var carrito = cargar("carrito", []);
var pedidos = cargar("pedidos", []);
var admins = cargar("admins", [{ usuario: "admin", clave: "admin123" }]);   // usuario y contraseña del primer administrador

var esAdmin = false;
var categoriaActual = "Todos";
var marcaActual = "Todas";   // solo se puede elegir una marca
var soloDisponibles = false;
var orden = "recomendado";
var textoBusqueda = "";
var pestanaAdmin = "pendientes";
var adminActual = "";     // nombre del administrador que entró
var busquedaAdmin = "";   // texto del buscador del panel
var fotoActual = "";        // foto del producto que se está agregando o editando
var productoElegido = 0;   // producto al que se le pregunta la cantidad
var idEditando = 0;       // código del producto que se edita (0 = producto nuevo)

// ===== 2. FUNCIONES DE AYUDA =====
function dinero(numero) {
  return "S/ " + Number(numero).toFixed(2);
}

// Precio con el descuento aplicado (si no hay descuento, es el mismo precio)
function precioFinal(p) {
  if (p.descuento > 0) {
    return p.precio * (1 - p.descuento / 100);
  }
  return p.precio;
}

// Foto de un producto: la que subió el administrador o, si no hay, imagenes/CODIGO.jpg
function fotoDe(p) {
  if (p.imagen != undefined && p.imagen != "") {
    return p.imagen;
  }
  return "imagenes/" + p.id + EXTENSION_FOTOS;
}

function limpiar(texto) {   // evita que se escriba código HTML dentro de los textos
  return String(texto).replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function mensaje(texto) {
  var aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.style.display = "block";
  setTimeout(function () { aviso.style.display = "none"; }, 2200);
}

function buscarProducto(id) {
  for (var i = 0; i < productos.length; i++) {
    if (productos[i].id == id) {
      return productos[i];
    }
  }
  return null;
}

function posicionEnCarrito(id) {
  for (var i = 0; i < carrito.length; i++) {
    if (carrito[i].id == id) {
      return i;
    }
  }
  return -1;
}

function cantidadCarrito() {
  var suma = 0;
  for (var i = 0; i < carrito.length; i++) {
    suma = suma + carrito[i].cantidad;
  }
  return suma;
}

function totalCarrito() {
  var suma = 0;
  for (var i = 0; i < carrito.length; i++) {
    var p = buscarProducto(carrito[i].id);
    suma = suma + precioFinal(p) * carrito[i].cantidad;
  }
  return suma;
}

function mostrar(html) {
  document.getElementById("contenido").innerHTML = html;
  window.scrollTo(0, 0);
}

// Actualiza el número del carrito, los botones de arriba y el menú
function actualizarCabecera() {
  // Si entró el administrador, la página muestra solo el panel (ver .modoAdmin en styles.css)
  if (esAdmin) {
    document.body.classList.add("modoAdmin");
  } else {
    document.body.classList.remove("modoAdmin");
  }
  document.getElementById("numCarrito").textContent = cantidadCarrito();
  if (usuario != null) {
    document.getElementById("btnUsuario").textContent = usuario.nombre + " (salir)";
    document.getElementById("btnCompras").style.display = "inline-block";
  } else {
    document.getElementById("btnUsuario").textContent = "Ingresar";
    document.getElementById("btnCompras").style.display = "none";
  }
  if (esAdmin) {
    document.getElementById("btnAdmin").textContent = "Salir de admin";
  } else {
    document.getElementById("btnAdmin").textContent = "Administrador";
  }

  var menu = "<button class='" + (categoriaActual == "Todos" ? "activo" : "") + "' onclick=\"cambiarCategoria('Todos')\">Todos los productos</button>";
  for (var i = 0; i < categorias.length; i++) {
    var clase = "";
    if (categoriaActual == categorias[i]) {
      clase = "activo";
    }
    menu = menu + "<button class='" + clase + "' onclick=\"cambiarCategoria('" + categorias[i] + "')\">" + categorias[i] + "</button>";
  }
  document.getElementById("menu").innerHTML = menu;
}

// ===== 3. PANTALLA DE INICIO =====
function verInicio() {
  if (esAdmin) {   // el administrador siempre vuelve a su panel
    verAdmin();
    return;
  }
  actualizarCabecera();
  mostrar(
    "<section class='portada'>" +
    "<h1>Encuentra la chapa ideal para tu espacio.</h1>" +
    "<p>Chapas, cerraduras y manijas para cada necesidad. Explora nuestro catálogo y arma tu pedido.</p>" +
    "<button class='amarillo' onclick='verCatalogo()'>Ver productos →</button></section>" +
    franja("Productos destacados", "destacado") +
    franja("Ofertas", "oferta") +
    "<div class='info'>" +
    "<div class='caja'><strong>Atención personalizada</strong><br><span class='chico'>Consulta disponibilidad y entrega</span></div>" +
    "<div class='caja'><strong>Catálogo organizado</strong><br><span class='chico'>Filtra por categoría y marca</span></div>" +
    "<div class='caja'><strong>Stock actualizado</strong><br><span class='chico'>Solo pides lo que hay disponible</span></div></div>"
  );
}

// Una franja de productos en el inicio (máximo 4). tipo: "destacado" u "oferta"
function franja(titulo, tipo) {
  var tarjetas = "";
  var cuenta = 0;
  for (var i = 0; i < productos.length; i++) {
    var p = productos[i];
    var sirve = false;
    if (tipo == "destacado" && p.destacado == true) { sirve = true; }
    if (tipo == "oferta" && p.descuento > 0) { sirve = true; }
    if (sirve && cuenta < 4) {
      tarjetas = tarjetas + tarjetaProducto(p);
      cuenta++;
    }
  }
  if (tarjetas == "") { return ""; }
  return "<h2>" + titulo + "</h2><div class='lista franja'>" + tarjetas + "</div>";
}

// Dibuja la tarjeta de un producto (se usa en el inicio y en el catálogo)
function tarjetaProducto(q) {
  var foto = "🔑";
  foto = "🔑<img src='" + limpiar(fotoDe(q)) + "' alt='' onerror=\"this.style.display='none'\">";   // si la foto no existe, queda la llave
  var etiquetaOferta = "";
  var precioHtml = "<span class='precio'>" + dinero(q.precio) + "</span>";
  if (q.descuento > 0) {
    etiquetaOferta = "<span class='oferta'>-" + q.descuento + "%</span>";
    precioHtml = "<span class='precio'>" + dinero(precioFinal(q)) + " <s class='tachado'>" + dinero(q.precio) + "</s></span>";
  }
  var estado = "";
  var boton = "<button class='amarillo' onclick='pedirCantidad(" + q.id + ")'>Agregar</button>";
  if (q.stock <= 0) {
    estado = "<span class='agotado'>Agotado</span>";
    boton = "<button class='gris' disabled>Sin stock</button>";
  } else if (q.stock <= 5) {
    estado = "<span class='pocos'>Quedan " + q.stock + "</span>";
  }
  return "<article class='producto'><div class='foto' onclick='verDetalle(" + q.id + ")'>" + foto + etiquetaOferta + "</div><div class='datos'>" +
    "<span class='chico'>" + q.marca + " · Código " + q.id + "</span>" +
    "<h3 class='enlace' onclick='verDetalle(" + q.id + ")'>" + limpiar(q.nombre) + "</h3>" + estado +
    precioHtml + boton + "</div></article>";
}

// Pantalla con todos los datos de un producto
function verDetalle(id) {
  actualizarCabecera();
  var p = buscarProducto(id);
  var foto = "🔑";
  foto = "🔑<img src='" + limpiar(fotoDe(p)) + "' alt='' onerror=\"this.style.display='none'\">";
  var descripcion = p.descripcion;
  if (descripcion == undefined || descripcion == "") { descripcion = "Consulta por WhatsApp para más detalles de este producto."; }
  var material = p.material;
  if (material == undefined || material == "") { material = "No indicado"; }
  var medidas = p.medidas;
  if (medidas == undefined || medidas == "") { medidas = "No indicadas"; }
  var precioHtml = "<p class='precio grande'>" + dinero(p.precio) + "</p>";
  if (p.descuento > 0) {
    precioHtml = "<p class='precio grande'>" + dinero(precioFinal(p)) + " <s class='tachado'>" + dinero(p.precio) + "</s> <span class='etiqueta'>-" + p.descuento + "%</span></p>";
  }
  var boton = "<button class='amarillo' onclick='pedirCantidad(" + p.id + ")'>Agregar al carrito</button>";
  var stockTexto = p.stock + " disponibles";
  if (p.stock <= 0) {
    boton = "<button class='gris' disabled>Sin stock</button>";
    stockTexto = "Agotado";
  }
  mostrar("<button class='gris' onclick='verCatalogo()'>← Volver al catálogo</button><br><br>" +
    "<div class='caja detalle'><div class='fotoGrande'>" + foto + "</div><div>" +
    "<span class='chico'>" + p.marca + " · " + p.categoria + " · Código " + p.id + "</span>" +
    "<h1>" + limpiar(p.nombre) + "</h1>" + precioHtml +
    "<p>" + limpiar(descripcion) + "</p>" +
    "<p><b>Material:</b> " + limpiar(material) + "<br><b>Medidas:</b> " + limpiar(medidas) + "<br><b>Stock:</b> " + stockTexto + "</p>" +
    boton + "</div></div>");
}

// ===== 4. CATÁLOGO =====
function cambiarCategoria(nombre) {
  categoriaActual = nombre;
  verCatalogo();
}

function cambiarMarca(marca) {
  marcaActual = marca;   // guarda la única marca elegida
  verCatalogo();
}

function cambiarDisponibles() {
  soloDisponibles = document.getElementById("chkDisponibles").checked;
  verCatalogo();
}

function cambiarOrden() {
  orden = document.getElementById("selOrden").value;
  verCatalogo();
}

function buscar() {
  textoBusqueda = document.getElementById("textoBuscar").value.toLowerCase();
  categoriaActual = "Todos";
  verCatalogo();
  return false;   // evita que la página se recargue
}

function verCatalogo() {
  actualizarCabecera();

  // Paso 1: elegir los productos que cumplen los filtros
  var lista = [];
  for (var i = 0; i < productos.length; i++) {
    var p = productos[i];
    var sirve = true;
    if (categoriaActual != "Todos" && p.categoria != categoriaActual) { sirve = false; }
    if (marcaActual != "Todas" && p.marca != marcaActual) { sirve = false; }
    if (soloDisponibles && p.stock <= 0) { sirve = false; }
    if (textoBusqueda != "" && (p.nombre + " " + p.marca).toLowerCase().indexOf(textoBusqueda) == -1) { sirve = false; }
    if (sirve) { lista.push(p); }
  }

  // Paso 2: ordenar
  if (orden == "menor") {
    lista.sort(function (a, b) { return a.precio - b.precio; });
  }
  if (orden == "mayor") {
    lista.sort(function (a, b) { return b.precio - a.precio; });
  }

  // Paso 3: dibujar los filtros
  var filtros = "<select id='selOrden' onchange='cambiarOrden()'>" +
    "<option value='recomendado'" + (orden == "recomendado" ? " selected" : "") + ">Orden recomendado</option>" +
    "<option value='menor'" + (orden == "menor" ? " selected" : "") + ">Precio: menor a mayor</option>" +
    "<option value='mayor'" + (orden == "mayor" ? " selected" : "") + ">Precio: mayor a menor</option></select>";

  filtros = filtros + "<h3>Categorías</h3>";
  var todas = ["Todos"].concat(categorias);
  for (var c = 0; c < todas.length; c++) {
    var marcado = "";
    if (categoriaActual == todas[c]) { marcado = "checked"; }
    filtros = filtros + "<label><input type='radio' name='cat' " + marcado + " onclick=\"cambiarCategoria('" + todas[c] + "')\"> " + todas[c] + "</label>";
  }

  filtros = filtros + "<h3>Marca</h3>";
  var todasMarcas = ["Todas"].concat(marcas);
  for (var m = 0; m < todasMarcas.length; m++) {
    var check = "";
    if (marcaActual == todasMarcas[m]) { check = "checked"; }
    filtros = filtros + "<label><input type='radio' name='marca' " + check + " onclick=\"cambiarMarca('" + todasMarcas[m] + "')\"> " + todasMarcas[m] + "</label>";
  }
  filtros = filtros + "<hr><label><input type='checkbox' id='chkDisponibles' " + (soloDisponibles ? "checked" : "") + " onclick='cambiarDisponibles()'> Solo disponibles</label>";

  // Paso 4: dibujar los productos
  var tarjetas = "";
  for (var j = 0; j < lista.length; j++) {
    tarjetas = tarjetas + tarjetaProducto(lista[j]);
  }
  if (lista.length == 0) {
    tarjetas = "<p class='chico'>No hay productos con esos filtros. Prueba quitando alguno.</p>";
  }

  mostrar("<h1>Productos disponibles</h1><p class='chico'>" + lista.length + " producto(s) encontrado(s)</p>" +
    "<div class='catalogo'><aside class='caja filtros'>" + filtros + "</aside><div class='lista'>" + tarjetas + "</div></div>");
}

// ===== 5. CARRITO =====
// Cuántas unidades se pueden agregar todavía (stock menos lo que ya está en el carrito)
function unidadesDisponibles(id) {
  var p = buscarProducto(id);
  var pos = posicionEnCarrito(id);
  if (pos == -1) {
    return p.stock;
  }
  return p.stock - carrito[pos].cantidad;
}

// Abre la ventana que pregunta cuántas unidades se quieren
function pedirCantidad(id) {
  var disponibles = unidadesDisponibles(id);
  if (disponibles <= 0) {
    mensaje("No hay más stock de este producto");
    return;
  }
  productoElegido = id;
  document.getElementById("nombreCantidad").textContent = buscarProducto(id).nombre + " (disponibles: " + disponibles + ")";
  document.getElementById("cantidadElegida").value = 1;
  document.getElementById("errorCantidad").textContent = "";
  document.getElementById("ventanaCantidad").showModal();
}

function cambiarCantidadVentana(cambio) {
  var campo = document.getElementById("cantidadElegida");
  var nueva = parseInt(campo.value);
  if (isNaN(nueva)) { nueva = 1; }
  nueva = nueva + cambio;
  if (nueva < 1) { nueva = 1; }
  campo.value = nueva;
}

function cerrarCantidad() {
  document.getElementById("ventanaCantidad").close();
}

function confirmarCantidad() {
  var cantidad = parseInt(document.getElementById("cantidadElegida").value);
  var disponibles = unidadesDisponibles(productoElegido);
  var error = document.getElementById("errorCantidad");
  if (isNaN(cantidad) || cantidad < 1) {
    error.textContent = "Escribe una cantidad de 1 o más.";
    return;
  }
  if (cantidad > disponibles) {
    error.textContent = "Solo hay " + disponibles + " disponible(s).";
    return;
  }
  agregar(productoElegido, cantidad);
  cerrarCantidad();
}

function agregar(id, cantidad) {
  var pos = posicionEnCarrito(id);
  if (pos == -1) {
    carrito.push({ id: id, cantidad: cantidad });
  } else {
    carrito[pos].cantidad = carrito[pos].cantidad + cantidad;
  }
  guardar("carrito", carrito);
  actualizarCabecera();
  mensaje(cantidad + " unidad(es) agregada(s) al carrito");
}

function cambiarCantidad(id, cambio) {
  var pos = posicionEnCarrito(id);
  var p = buscarProducto(id);
  var nueva = carrito[pos].cantidad + cambio;
  if (nueva > p.stock) {
    mensaje("No hay más stock de este producto");
    return;
  }
  if (nueva <= 0) {
    carrito.splice(pos, 1);
  } else {
    carrito[pos].cantidad = nueva;
  }
  guardar("carrito", carrito);
  verCarrito();
}

function quitar(id) {
  carrito.splice(posicionEnCarrito(id), 1);
  guardar("carrito", carrito);
  verCarrito();
}

function verCarrito() {
  actualizarCabecera();
  var html = "<h1>Carrito de compras</h1><button class='gris' onclick='verCatalogo()'>← Seguir comprando</button><br><br>";
  if (carrito.length == 0) {
    mostrar(html + "<p class='chico'>Tu carrito está vacío. Agrega productos desde el catálogo.</p>");
    return;
  }
  for (var i = 0; i < carrito.length; i++) {
    var p = buscarProducto(carrito[i].id);
    html = html + "<div class='caja'><div class='fila'><div><strong>" + limpiar(p.nombre) + "</strong><br>" +
      "<span class='chico'>Código " + p.id + " · " + p.marca + " · " + dinero(precioFinal(p)) + " c/u</span>" +
      "<p class='cantidad'><button onclick='cambiarCantidad(" + p.id + ", -1)'>-</button><b>" + carrito[i].cantidad + "</b>" +
      "<button onclick='cambiarCantidad(" + p.id + ", 1)'>+</button></p>" +
      "<button class='rojo' onclick='quitar(" + p.id + ")'>Quitar</button></div>" +
      "<strong>" + dinero(precioFinal(p) * carrito[i].cantidad) + "</strong></div></div>";
  }
  html = html + "<div class='caja'><div class='fila'><span>Subtotal</span><b>" + dinero(totalCarrito()) + "</b></div>" +
    "<div class='fila'><span>Envío</span><span>Por coordinar</span></div>" +
    "<div class='fila total'><span>Total</span><span>" + dinero(totalCarrito()) + "</span></div>" +
    "<button class='amarillo ancho' onclick='continuarCompra()'>Continuar compra →</button></div>";
  mostrar(html);
}

function continuarCompra() {
  if (usuario == null) {
    mensaje("Ingresa para continuar con tu pedido");
    verLogin();
  } else {
    verPago();
  }
}

// ===== 6. CUENTAS =====
function clicUsuario() {
  if (usuario != null) {
    usuario = null;
    guardar("usuario", null);
    mensaje("Sesión cerrada");
    verInicio();
  } else {
    verLogin();
  }
}

function verLogin() {
  actualizarCabecera();
  mostrar("<form class='caja formulario' onsubmit='iniciarSesion(); return false;'>" +
    "<h1>Iniciar sesión</h1><p class='chico'>Ingresa para continuar con tu pedido y consultar tus compras.</p>" +
    "<label>Correo electrónico</label><input type='email' id='correo' placeholder='correo@ejemplo.com'>" +
    "<label>Contraseña</label><input type='password' id='clave' placeholder='Mínimo 6 caracteres'>" +
    "<p class='error' id='error'></p><button class='amarillo ancho'>Ingresar</button>" +
    "<p>¿No tienes cuenta? <a href='#' onclick='verRegistro(); return false;'>Crear cuenta</a></p>" +
    "<p class='chico'>Prototipo: las cuentas se guardan solo en este navegador.</p></form>");
}

function iniciarSesion() {
  var correo = document.getElementById("correo").value.trim().toLowerCase();
  var clave = document.getElementById("clave").value;
  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo == correo && usuarios[i].clave == clave) {
      usuario = usuarios[i];
      guardar("usuario", usuario);
      if (carrito.length > 0) { verCarrito(); } else { verCatalogo(); }
      return;
    }
  }
  document.getElementById("error").textContent = "Correo o contraseña incorrectos.";
}

function verRegistro() {
  actualizarCabecera();
  mostrar("<form class='caja formulario' onsubmit='crearCuenta(); return false;'>" +
    "<h1>Crear cuenta</h1><p class='chico'>Regístrate para hacer pedidos.</p>" +
    "<label>Nombre completo</label><input type='text' id='nombre'>" +
    "<label>Correo electrónico</label><input type='email' id='correo' placeholder='correo@ejemplo.com'>" +
    "<label>Contraseña</label><input type='password' id='clave' placeholder='Mínimo 6 caracteres'>" +
    "<p class='error' id='error'></p><button class='amarillo ancho'>Crear cuenta</button>" +
    "<p>¿Ya tienes cuenta? <a href='#' onclick='verLogin(); return false;'>Ingresar</a></p></form>");
}

function crearCuenta() {
  var nombre = document.getElementById("nombre").value.trim();
  var correo = document.getElementById("correo").value.trim().toLowerCase();
  var clave = document.getElementById("clave").value;
  var error = document.getElementById("error");
  if (nombre == "" || correo.indexOf("@") == -1) {
    error.textContent = "Escribe tu nombre y un correo válido.";
    return;
  }
  if (clave.length < 6) {
    error.textContent = "La contraseña debe tener al menos 6 caracteres.";
    return;
  }
  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo == correo) {
      error.textContent = "Ese correo ya tiene una cuenta.";
      return;
    }
  }
  usuario = { nombre: nombre, correo: correo, clave: clave };
  usuarios.push(usuario);
  guardar("usuarios", usuarios);
  guardar("usuario", usuario);
  mensaje("Cuenta creada");
  verCatalogo();
}

// ===== 7. PAGO Y PEDIDO =====
function verPago() {
  actualizarCabecera();
  mostrar("<form class='caja formulario' onsubmit='confirmarPedido(); return false;'>" +
    "<h1>Datos de entrega</h1><p class='chico'>Total: <b>" + dinero(totalCarrito()) + "</b>. El envío se coordina contigo.</p>" +
    "<label>Teléfono o WhatsApp</label><input type='tel' id='telefono'>" +
    "<label>Dirección o distrito</label><input type='text' id='direccion'>" +
    opcionesPago() +
    "<p class='error' id='error'></p><button class='amarillo ancho'>Confirmar pedido y enviar por WhatsApp</button></form>");
}

// Texto de ayuda según la forma de pago
function infoPago(forma) {
  if (forma == "Yape" || forma == "Plin") {
    return "Paga al número " + NUMERO_YAPE + " y envía la captura por WhatsApp.";
  }
  if (forma == "Transferencia bancaria") {
    return "Cuenta: " + CUENTA_BANCO + ". Envía la constancia por WhatsApp.";
  }
  return "Pagas en efectivo cuando recibas tu pedido.";
}

function opcionesPago() {
  var html = "<label>Forma de pago</label>";
  for (var i = 0; i < formasPago.length; i++) {
    html = html + "<label class='opcionPago'><input type='radio' name='pago' value='" + formasPago[i] + "' onclick='mostrarInfoPago(this.value)'> " + formasPago[i] + "</label>";
  }
  return html + "<p class='chico' id='infoPago'>Elige cómo vas a pagar.</p>";
}

function mostrarInfoPago(forma) {
  document.getElementById("infoPago").textContent = infoPago(forma);
}

// Forma de pago de un pedido (los pedidos antiguos no la tienen)
function textoPago(pedido) {
  if (pedido.pago == undefined) { return "Pago no indicado"; }
  return pedido.pago;
}

function confirmarPedido() {
  var telefono = document.getElementById("telefono").value.trim();
  var direccion = document.getElementById("direccion").value.trim();
  if (telefono == "" || direccion == "") {
    document.getElementById("error").textContent = "Completa teléfono y dirección.";
    return;
  }
  var forma = "";
  var opciones = document.getElementsByName("pago");
  for (var f = 0; f < opciones.length; f++) {
    if (opciones[f].checked) { forma = opciones[f].value; }
  }
  if (forma == "") {
    document.getElementById("error").textContent = "Elige una forma de pago.";
    return;
  }
  // Revisar que todavía haya stock
  for (var i = 0; i < carrito.length; i++) {
    var p = buscarProducto(carrito[i].id);
    if (carrito[i].cantidad > p.stock) {
      document.getElementById("error").textContent = "Ya no hay stock suficiente de: " + p.nombre;
      return;
    }
  }
  // Guardar el pedido y descontar el stock
  var items = [];
  for (var k = 0; k < carrito.length; k++) {
    var prod = buscarProducto(carrito[k].id);
    prod.stock = prod.stock - carrito[k].cantidad;
    items.push({ id: prod.id, nombre: prod.nombre, precio: precioFinal(prod), cantidad: carrito[k].cantidad });
  }
  pedidos.push({
    id: 1001 + pedidos.length, cliente: usuario.nombre, correo: usuario.correo, pago: forma, telefono: telefono, direccion: direccion,
    items: items, total: totalCarrito(), estado: "Pendiente", fecha: new Date().toLocaleString()
  });
  var pedidoNuevo = pedidos[pedidos.length - 1];
  carrito = [];
  guardar("productos", productos);
  guardar("pedidos", pedidos);
  guardar("carrito", carrito);
  mensaje("Pedido guardado. Se abrirá WhatsApp para avisar a la tienda.");
  verMisCompras();
  abrirWhatsApp(pedidoNuevo);
}

// ===== 7B. MIS COMPRAS Y WHATSAPP =====
function verMisCompras() {
  actualizarCabecera();
  if (usuario == null) {
    verLogin();
    return;
  }
  var html = "<h1>Mis compras</h1>";
  var hay = false;
  for (var i = pedidos.length - 1; i >= 0; i--) {
    var o = pedidos[i];
    if (o.correo != usuario.correo) { continue; }   // solo los pedidos de este cliente
    hay = true;
    var detalle = "";
    for (var j = 0; j < o.items.length; j++) {
      detalle = detalle + o.items[j].cantidad + " × " + limpiar(o.items[j].nombre) + "<br>";
    }
    var clase = "etiqueta";
    if (o.estado == "Entregado") { clase = "etiqueta listo"; }
    html = html + "<div class='caja'><div class='fila'><strong>Pedido " + o.id + "</strong><span class='" + clase + "'>" + o.estado + "</span></div>" +
      "<span class='chico'>" + o.fecha + "</span><p>" + detalle + "</p><strong>Total: " + dinero(o.total) + "</strong><br><span class='chico'>Forma de pago: " + textoPago(o) + "</span></div>";
  }
  if (!hay) {
    html = html + "<p class='chico'>Aún no tienes compras.</p><button class='amarillo' onclick='verCatalogo()'>Ver productos</button>";
  }
  mostrar(html);
}

// Abre WhatsApp con el detalle del pedido ya escrito
function abrirWhatsApp(pedido) {
  var texto = "Hola, quiero confirmar mi pedido N° " + pedido.id + "\n" +
    "Cliente: " + pedido.cliente + "\nTeléfono: " + pedido.telefono + "\nDirección: " + pedido.direccion + "\n\n";
  for (var i = 0; i < pedido.items.length; i++) {
    var it = pedido.items[i];
    texto = texto + it.cantidad + " x " + it.nombre + " - " + dinero(it.precio * it.cantidad) + "\n";
  }
  texto = texto + "\nTotal: " + dinero(pedido.total) + "\nForma de pago: " + textoPago(pedido);
  window.open("https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(texto), "_blank");
}

// ===== 8. ADMINISTRADOR =====
function clicAdmin() {
  if (esAdmin) {
    esAdmin = false;
    adminActual = "";
    mensaje("Saliste del panel");
    verInicio();
  } else {
    document.getElementById("usuarioAdmin").value = "";
    document.getElementById("claveAdmin").value = "";
    document.getElementById("errorAdmin").textContent = "";
    document.getElementById("ventanaAdmin").showModal();
  }
}

function cerrarVentana() {
  document.getElementById("ventanaAdmin").close();
}

function entrarAdmin() {
  var nombre = document.getElementById("usuarioAdmin").value.trim();
  var clave = document.getElementById("claveAdmin").value;
  for (var i = 0; i < admins.length; i++) {
    if (admins[i].usuario == nombre && admins[i].clave == clave) {
      esAdmin = true;
      adminActual = nombre;
      pestanaAdmin = "pendientes";
      busquedaAdmin = "";
      idEditando = 0;
      cerrarVentana();
      verAdmin();
      return;
    }
  }
  document.getElementById("errorAdmin").textContent = "Usuario o contraseña incorrectos.";
}

function cambiarPestana(nombre) {
  pestanaAdmin = nombre;
  busquedaAdmin = "";
  if (nombre != "producto") { idEditando = 0; }
  verAdmin();
}

function buscarAdmin() {
  busquedaAdmin = document.getElementById("buscarAdmin").value.toLowerCase();
  verAdmin();
}

// Barra con buscador y, si se pide, el botón de imprimir
function barraAdmin(conExportar) {
  var html = "<div class='barra noimprimir'><form onsubmit='buscarAdmin(); return false;'>" +
    "<input type='text' id='buscarAdmin' placeholder='Buscar...' value=\"" + limpiar(busquedaAdmin) + "\"><button class='gris'>Buscar</button></form>";
  if (conExportar) {
    html = html + "<button class='gris' onclick='window.print()'>Imprimir</button>";
  }
  return html + "</div>";
}

function tablaPedidos(estado) {
  var filas = "";
  for (var i = pedidos.length - 1; i >= 0; i--) {   // los más nuevos primero
    var o = pedidos[i];
    if (o.estado != estado) { continue; }
    var detalle = "";
    for (var j = 0; j < o.items.length; j++) {
      detalle = detalle + o.items[j].cantidad + " × " + limpiar(o.items[j].nombre) + "<br>";
    }
    var texto = (o.id + " " + o.cliente + " " + o.telefono + " " + detalle).toLowerCase();
    if (busquedaAdmin != "" && texto.indexOf(busquedaAdmin) == -1) { continue; }
    var botones = "";
    if (estado == "Pendiente") {
      botones = "<td class='noimprimir'><button class='amarillo' onclick='marcarEntregado(" + o.id + ")'>Entregado</button> " +
        "<button class='rojo' onclick='cancelarPedido(" + o.id + ")'>Cancelar</button></td>";
    }
    filas = filas + "<tr><td>" + o.id + "<br><span class='chico'>" + o.fecha + "</span></td>" +
      "<td>" + limpiar(o.cliente) + "<br><span class='chico'>" + limpiar(o.telefono) + "<br>" + limpiar(o.direccion) + "</span></td>" +
      "<td>" + detalle + "</td><td><b>" + dinero(o.total) + "</b><br><span class='chico'>" + textoPago(o) + "</span></td>" + botones + "</tr>";
  }
  if (filas == "") {
    return "<div class='caja'><p class='chico'>No hay pedidos en esta lista.</p></div>";
  }
  var extra = "";
  if (estado == "Pendiente") { extra = "<th class='noimprimir'></th>"; }
  return "<div class='caja tabla'><table><tr><th>N.°</th><th>Cliente</th><th>Productos</th><th>Total</th>" + extra + "</tr>" + filas + "</table></div>";
}

function verAdmin() {
  actualizarCabecera();
  var pendientes = 0;
  var ventas = 0;
  for (var i = 0; i < pedidos.length; i++) {
    if (pedidos[i].estado == "Pendiente") { pendientes++; } else { ventas = ventas + pedidos[i].total; }
  }
  var pocos = 0;
  for (var j = 0; j < productos.length; j++) {
    if (productos[j].stock <= 5) { pocos++; }
  }

  var html = "<h1>Panel de administrador</h1><p class='chico noimprimir'>Sesión de: " + limpiar(adminActual) + "</p><div class='resumen'>" +
    "<div class='caja'><span class='chico'>Pedidos pendientes</span><b>" + pendientes + "</b></div>" +
    "<div class='caja'><span class='chico'>Ventas entregadas</span><b>" + dinero(ventas) + "</b></div>" +
    "<div class='caja'><span class='chico'>Productos con stock bajo (5 o menos)</span><b>" + pocos + "</b></div></div>";

  var nombreProducto = "Nuevo producto";
  if (idEditando > 0) { nombreProducto = "Editar producto"; }
  var nombres = [["pendientes", "Pedidos pendientes"], ["entregados", "Pedidos entregados"], ["stock", "Stock"], ["producto", nombreProducto], ["admins", "Administradores"]];
  html = html + "<div class='pestanas'>";
  for (var n = 0; n < nombres.length; n++) {
    var clase = "";
    if (pestanaAdmin == nombres[n][0]) { clase = "activo"; }
    html = html + "<button class='" + clase + "' onclick=\"cambiarPestana('" + nombres[n][0] + "')\">" + nombres[n][1] + "</button>";
  }
  html = html + "</div>";

  if (pestanaAdmin == "pendientes") { html = html + barraAdmin(true) + tablaPedidos("Pendiente"); }
  if (pestanaAdmin == "entregados") { html = html + barraAdmin(true) + tablaPedidos("Entregado"); }
  if (pestanaAdmin == "stock") { html = html + barraAdmin(false) + tablaStock(); }
  if (pestanaAdmin == "producto") { html = html + formularioProducto(); }
  if (pestanaAdmin == "admins") { html = html + pantallaAdmins(); }
  mostrar(html);
}

function marcarEntregado(id) {
  for (var i = 0; i < pedidos.length; i++) {
    if (pedidos[i].id == id) { pedidos[i].estado = "Entregado"; }
  }
  guardar("pedidos", pedidos);
  mensaje("Pedido marcado como entregado");
  verAdmin();
}

function cancelarPedido(id) {
  if (!confirm("¿Cancelar este pedido? El stock volverá al inventario.")) { return; }
  for (var i = 0; i < pedidos.length; i++) {
    if (pedidos[i].id == id) {
      for (var j = 0; j < pedidos[i].items.length; j++) {
        var p = buscarProducto(pedidos[i].items[j].id);
        if (p != null) { p.stock = p.stock + pedidos[i].items[j].cantidad; }
      }
      pedidos.splice(i, 1);
      break;
    }
  }
  guardar("pedidos", pedidos);
  guardar("productos", productos);
  mensaje("Pedido cancelado");
  verAdmin();
}

function tablaStock() {
  var filas = "";
  for (var i = 0; i < productos.length; i++) {
    var p = productos[i];
    var texto = (p.id + " " + p.nombre + " " + p.marca + " " + p.categoria).toLowerCase();
    if (busquedaAdmin != "" && texto.indexOf(busquedaAdmin) == -1) { continue; }
    var precioTexto = dinero(p.precio);
    if (p.descuento > 0) { precioTexto = dinero(precioFinal(p)) + " (-" + p.descuento + "%)"; }
    filas = filas + "<tr><td>" + miniatura(p) + "<br>" + botonFoto(p) + "</td><td>" + p.id + "</td><td>" + limpiar(p.nombre) + "</td><td>" + p.marca + "</td><td>" + precioTexto + "</td>" +
      "<td><input type='number' min='0' id='stock" + p.id + "' value='" + p.stock + "'></td>" +
      "<td><button class='gris' onclick='editarProducto(" + p.id + ")'>Editar</button> " +
      "<button class='rojo' onclick='eliminarProducto(" + p.id + ")'>Eliminar</button></td></tr>";
  }
  if (filas == "") {
    return "<div class='caja'><p class='chico'>No se encontraron productos.</p></div>";
  }
  return "<div class='caja tabla'><table><tr><th>Foto</th><th>Código</th><th>Producto</th><th>Marca</th><th>Precio</th><th>Stock</th><th></th></tr>" + filas +
    "</table><p><button class='amarillo' onclick='guardarStock()'>Guardar stock</button></p></div>";
}

function guardarStock() {
  for (var i = 0; i < productos.length; i++) {
    var campo = document.getElementById("stock" + productos[i].id);
    if (campo != null) {   // si la fila estaba oculta por la búsqueda, no hay campo
      var valor = parseInt(campo.value);
      if (isNaN(valor) || valor < 0) { valor = 0; }
      productos[i].stock = valor;
    }
  }
  guardar("productos", productos);
  mensaje("Stock guardado");
  verAdmin();
}

function eliminarProducto(id) {
  if (!confirm("¿Eliminar este producto del catálogo?")) { return; }
  for (var i = 0; i < productos.length; i++) {
    if (productos[i].id == id) {
      productos.splice(i, 1);
      break;
    }
  }
  guardar("productos", productos);
  verAdmin();
}

function editarProducto(id) {
  idEditando = id;
  pestanaAdmin = "producto";
  verAdmin();
}

// Devuelve "" si el dato no existe (productos antiguos)
function valor(dato) {
  if (dato == undefined) { return ""; }
  return limpiar(dato);
}

function opciones(lista, elegido) {
  var html = "";
  for (var i = 0; i < lista.length; i++) {
    var sel = "";
    if (lista[i] == elegido) { sel = " selected"; }
    html = html + "<option" + sel + ">" + lista[i] + "</option>";
  }
  return html;
}

// Sirve para agregar un producto nuevo (idEditando = 0) o editar uno existente
function formularioProducto() {
  var p = { nombre: "", categoria: categorias[0], marca: marcas[0], precio: "", descuento: 0, stock: 1, material: "", medidas: "", descripcion: "", imagen: "", destacado: false };
  var titulo = "Agregar producto";
  if (idEditando > 0) {
    p = buscarProducto(idEditando);
    titulo = "Editar producto (código " + p.id + ")";
  }
  var marcado = "";
  if (p.destacado == true) { marcado = "checked"; }
  fotoActual = "";
  if (p.imagen != undefined) { fotoActual = p.imagen; }
  return "<form class='caja formulario' onsubmit='guardarProducto(); return false;'><h2>" + titulo + "</h2>" +
    "<label>Nombre</label><input type='text' id='pNombre' value=\"" + valor(p.nombre) + "\">" +
    "<label>Categoría</label><select id='pCategoria'>" + opciones(categorias, p.categoria) + "</select>" +
    "<label>Marca</label><select id='pMarca'>" + opciones(marcas, p.marca) + "</select>" +
    "<label>Precio (S/)</label><input type='number' min='0' step='0.01' id='pPrecio' value=\"" + valor(p.precio) + "\">" +
    "<label>Descuento (%) - 0 si no hay oferta</label><input type='number' min='0' max='90' id='pDescuento' value=\"" + (p.descuento > 0 ? p.descuento : 0) + "\">" +
    "<label>Stock</label><input type='number' min='0' id='pStock' value=\"" + valor(p.stock) + "\">" +
    "<label>Material</label><input type='text' id='pMaterial' value=\"" + valor(p.material) + "\">" +
    "<label>Medidas</label><input type='text' id='pMedidas' value=\"" + valor(p.medidas) + "\">" +
    "<label>Descripción</label><textarea id='pDescripcion' rows='3'>" + valor(p.descripcion) + "</textarea>" +
    "<label>Foto del producto (desde tu celular o PC)</label><input type='file' id='pFoto' accept='image/*' onchange='cargarFoto()'>" +
    "<img id='vistaFoto' class='vistaFoto' alt='' src=\"" + valor(fotoActual) + "\" " + (fotoActual == "" ? "style='display:none'" : "") + ">" +
    "<button type='button' class='gris' onclick='quitarFoto()'>Quitar foto</button>" +
    "<label><input type='checkbox' id='pDestacado' " + marcado + "> Mostrar como destacado en el inicio</label>" +
    "<p class='error' id='error'></p><button class='amarillo ancho'>Guardar producto</button></form>";
}

function guardarProducto() {
  var nombre = document.getElementById("pNombre").value.trim();
  var precio = parseFloat(document.getElementById("pPrecio").value);
  var stock = parseInt(document.getElementById("pStock").value);
  var descuento = parseInt(document.getElementById("pDescuento").value);
  if (isNaN(descuento) || descuento < 0) { descuento = 0; }
  if (descuento > 90) { descuento = 90; }
  if (nombre == "" || isNaN(precio) || isNaN(stock)) {
    document.getElementById("error").textContent = "Completa nombre, precio y stock.";
    return;
  }
  var datos = {
    nombre: nombre,
    categoria: document.getElementById("pCategoria").value,
    marca: document.getElementById("pMarca").value,
    precio: precio, descuento: descuento, stock: stock,
    material: document.getElementById("pMaterial").value.trim(),
    medidas: document.getElementById("pMedidas").value.trim(),
    descripcion: document.getElementById("pDescripcion").value.trim(),
    imagen: fotoActual,
    destacado: document.getElementById("pDestacado").checked
  };
  if (idEditando > 0) {
    var p = buscarProducto(idEditando);
    for (var campo in datos) {   // copia cada dato nuevo al producto
      p[campo] = datos[campo];
    }
    mensaje("Producto actualizado");
  } else {
    var mayor = 0;   // buscamos el código más alto para dar el siguiente
    for (var i = 0; i < productos.length; i++) {
      if (productos[i].id > mayor) { mayor = productos[i].id; }
    }
    datos.id = mayor + 1;
    productos.push(datos);
    mensaje("Producto agregado");
  }
  guardar("productos", productos);
  idEditando = 0;
  pestanaAdmin = "stock";
  verAdmin();
}

// Lee una foto, la reduce a 600 px y se la entrega (como texto) a la función alTerminar
function reducirFoto(archivo, alTerminar) {
  var lector = new FileReader();
  lector.onload = function () {         // se ejecuta cuando termina de leer el archivo
    var imagen = new Image();
    imagen.onload = function () {       // se ejecuta cuando la imagen está lista
      var maximo = 600;
      var escala = Math.min(1, maximo / Math.max(imagen.width, imagen.height));
      var lienzo = document.createElement("canvas");
      lienzo.width = Math.round(imagen.width * escala);
      lienzo.height = Math.round(imagen.height * escala);
      lienzo.getContext("2d").drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      alTerminar(lienzo.toDataURL("image/jpeg", 0.8));
    };
    imagen.src = lector.result;
  };
  lector.readAsDataURL(archivo);
}

// Foto elegida dentro del formulario de editar producto
function cargarFoto() {
  var archivo = document.getElementById("pFoto").files[0];
  if (archivo == undefined) { return; }
  reducirFoto(archivo, function (datos) {
    fotoActual = datos;
    var vista = document.getElementById("vistaFoto");
    vista.src = datos;
    vista.style.display = "block";
  });
}

// Foto subida directo desde la tabla de Stock (se guarda al instante)
function subirFoto(id, campo) {
  var archivo = campo.files[0];
  if (archivo == undefined) { return; }
  reducirFoto(archivo, function (datos) {
    buscarProducto(id).imagen = datos;
    guardar("productos", productos);
    mensaje("Foto guardada");
    verAdmin();
  });
}

// Botón "Subir foto" de cada fila de la tabla de Stock
function botonFoto(p) {
  var texto = "Subir foto";
  if (p.imagen != undefined && p.imagen != "") { texto = "Cambiar foto"; }
  return "<label class='botonFoto'>" + texto + "<input type='file' accept='image/*' style='display:none' onchange='subirFoto(" + p.id + ", this)'></label>";
}

function quitarFoto() {
  fotoActual = "";
  document.getElementById("pFoto").value = "";
  document.getElementById("vistaFoto").style.display = "none";
}

// Foto pequeña para la tabla de stock
function miniatura(p) {
  return "<img class='mini' alt='' src=\"" + limpiar(fotoDe(p)) + "\" onerror=\"this.outerHTML='🔑'\">";
}

// Varios administradores
function pantallaAdmins() {
  var filas = "";
  for (var i = 0; i < admins.length; i++) {
    filas = filas + "<tr><td>" + limpiar(admins[i].usuario) + "</td><td><button class='rojo' onclick=\"eliminarAdmin('" + i + "')\">Eliminar</button></td></tr>";
  }
  return "<div class='caja tabla'><h2>Administradores</h2><table><tr><th>Usuario</th><th></th></tr>" + filas + "</table></div>" +
    "<form class='caja formulario' onsubmit='agregarAdmin(); return false;'><h2>Nuevo administrador</h2>" +
    "<label>Usuario</label><input type='text' id='aUsuario'>" +
    "<label>Contraseña</label><input type='password' id='aClave' placeholder='Mínimo 6 caracteres'>" +
    "<p class='error' id='error'></p><button class='amarillo ancho'>Agregar administrador</button></form>";
}

function agregarAdmin() {
  var nombre = document.getElementById("aUsuario").value.trim();
  var clave = document.getElementById("aClave").value;
  if (nombre == "" || clave.length < 6) {
    document.getElementById("error").textContent = "Escribe un usuario y una contraseña de al menos 6 caracteres.";
    return;
  }
  for (var i = 0; i < admins.length; i++) {
    if (admins[i].usuario == nombre) {
      document.getElementById("error").textContent = "Ese usuario ya existe.";
      return;
    }
  }
  admins.push({ usuario: nombre, clave: clave });
  guardar("admins", admins);
  mensaje("Administrador agregado");
  verAdmin();
}

function eliminarAdmin(posicion) {
  if (admins.length == 1) {
    mensaje("Debe quedar al menos un administrador");
    return;
  }
  if (admins[posicion].usuario == adminActual) {
    mensaje("No puedes eliminar tu propia cuenta");
    return;
  }
  if (!confirm("¿Eliminar este administrador?")) { return; }
  admins.splice(posicion, 1);
  guardar("admins", admins);
  verAdmin();
}

// ===== 9. AL ABRIR LA PÁGINA =====
verInicio();
