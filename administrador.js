var productosDefault = [
    { nombre: 'Pizza Margarita', descripcion: 'Pizza clásica con salsa de tomate y mozzarella', precio: 120.00, imagen: 'imagenes/pizza-margarita.jpg' },
    { nombre: 'Hamburguesa Clasica', descripcion: 'Hamburguesa con carne, lechuga y tomate', precio: 85.00, imagen: 'imagenes/hamburguesa clasica.webp' },
    { nombre: 'Ensalada Cesar', descripcion: 'Ensalada con aderezo cesar', precio: 90.00, imagen: 'imagenes/ensalada cesar.jpg' },
    { nombre: 'Pasta Alfredo', descripcion: 'Pasta con salsa alfredo', precio: 99.00, imagen: 'imagenes/pasta alfredo.avif' },
    { nombre: 'Empanadas', descripcion: 'Empanadas de carne', precio: 75.00, imagen: 'imagenes/empanadas.webp' },
    { nombre: 'Ensalada de frutas', descripcion: 'Ensalada de frutas frescas', precio: 130.00, imagen: 'imagenes/ensalada de frutas.jpg' },
    { nombre: 'Cachitos', descripcion: 'Cachitos con jamon y queso', precio: 110.00, imagen: 'imagenes/cachitos.webp' },
    { nombre: 'Refrescos', descripcion: 'Refrescos различных sabores', precio: 95.00, imagen: 'imagenes/refrescos.jpg' },
    { nombre: 'Agua Mineral', descripcion: 'Agua mineral natural', precio: 70.00, imagen: 'imagenes/agua minera.webp' },
    { nombre: 'Batidos', descripcion: 'Batidos de frutas', precio: 105.00, imagen: 'imagenes/batidos.jpg' },
    { nombre: 'Tequeños', descripcion: 'Tequeños con queso', precio: 90.00, imagen: 'imagenes/tequeños.webp' },
    { nombre: 'Helado', descripcion: 'Helado de crema', precio: 115.00, imagen: 'imagenes/Helados.jpg' },
    { nombre: 'Cafe', descripcion: 'Cafe recien hecho', precio: 125.00, imagen: 'imagenes/cafe.jpg' },
    { nombre: 'Rollos primavera', descripcion: 'Rollos primavera con vegetales', precio: 140.00, imagen: 'imagenes/rollos primavera.jpg' },
    { nombre: 'Hamburguesa vegana', descripcion: 'Hamburguesa vegetariana', precio: 100.00, imagen: 'imagenes/hamburguesa vegana.jpg' }
];

function inicializarProductos() {
    var productosGuardados = localStorage.getItem('productos');
    if (!productosGuardados) {
        localStorage.setItem('productos', JSON.stringify(productosDefault));
    }
}

function obtenerProductos() {
    var json = localStorage.getItem('productos');
    return json ? JSON.parse(json) : productosDefault;
}

function guardarProductos(productos) {
    localStorage.setItem('productos', JSON.stringify(productos));
}

function agregarProducto() {
    var nombre = document.getElementById('nombre-producto').value.trim();
    var descripcion = document.getElementById('descripcion-producto').value.trim();
    var precio = parseFloat(document.getElementById('precio-producto').value);
    var imagen = document.getElementById('imagen-producto').value.trim();

    if (!nombre || isNaN(precio)) {
        alert('Por favor complete el nombre y el precio del producto.');
        return;
    }

    var productos = obtenerProductos();
    productos.push({
        nombre: nombre,
        descripcion: descripcion || '',
        precio: precio,
        imagen: imagen || 'https://via.placeholder.com/220x140?text=Producto'
    });

    guardarProductos(productos);
    document.getElementById('nombre-producto').value = '';
    document.getElementById('descripcion-producto').value = '';
    document.getElementById('precio-producto').value = '';
    document.getElementById('imagen-producto').value = '';

    alert('Producto agregado exitosamente.');
    renderizarProductos();
}

function eliminarProducto(index) {
    if (!confirm('Esta seguro de eliminar este producto?')) {
        return;
    }
    var productos = obtenerProductos();
    productos.splice(index, 1);
    guardarProductos(productos);
    renderizarProductos();
}

function renderizarProductos() {
    var productos = obtenerProductos();
    var contenedor = document.getElementById('lista-productos');

    if (productos.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No hay productos en el catalogo.</p>';
        return;
    }

    var html = '';
    for (var i = 0; i < productos.length; i++) {
        var producto = productos[i];
        console.log("producto.imagen=", producto.imagen);
        html += '<div class="producto-card">' +
            '<img src="' + producto.imagen + '" alt="' + producto.nombre + '" onerror="this.src=\'https://via.placeholder.com/80x60?text=Imagen\'">' +
            '<div class="producto-info">' +
            '<h4>' + producto.nombre + '</h4>' +
            '<p>' + (producto.descripcion || 'Sin descripcion') + '</p>' +
            '</div>' +
            '<div class="producto-precio">Bs. ' + producto.precio.toFixed(2) + '</div>' +
            '<button class="btn-eliminar" onclick="eliminarProducto(' + i + ')">Eliminar</button>' +
            '</div>';
    }
    contenedor.innerHTML = html;
}

function obtenerHistorial() {
    var todosLosHistoriales = [];

    for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.indexOf('historialCompras_') === 0) {
            var json = localStorage.getItem(key);
            if (json) {
                var historialUsuario = JSON.parse(json);
                var emailUsuario = key.replace('historialCompras_', '');
                for (var j = 0; j < historialUsuario.length; j++) {
                    historialUsuario[j].emailUsuario = emailUsuario;
                    todosLosHistoriales.push(historialUsuario[j]);
                }
            }
        }
    }

    return todosLosHistoriales;
}

function dibujarHistorial() {
    var historial = obtenerHistorial();
    var contenedor = document.getElementById('historial');

    document.getElementById('total-compras').textContent = historial.length;
    var ingresos = 0;
    for (var i = 0; i < historial.length; i++) {
        ingresos += historial[i].total;
    }
    document.getElementById('ingresos-totales').textContent = 'Bs. ' + ingresos.toFixed(2);

    if (historial.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No hay compras realizadas aun.</p>';
        return;
    }

    historial.sort(function(a, b) { return new Date(b.fecha) - new Date(a.fecha); });

    var html = '';
    for (var i = 0; i < historial.length; i++) {
        var compra = historial[i];
        var fecha = new Date(compra.fecha).toLocaleString('es-VE');
        var emailMostrar = compra.emailUsuario || 'invitado';
        var referencia = compra.referencia || 'Sin referencia';

        var filas = '';
        for (var j = 0; j < compra.productos.length; j++) {
            var item = compra.productos[j];
            filas += '<tr>' +
                '<td>' + item.nombre + '</td>' +
                '<td>' + (item.precioText || 'Bs. ' + item.precio.toFixed(2)) + '</td>' +
                '<td>' + item.cantidad + '</td>' +
                '<td>Bs. ' + (item.precio * item.cantidad).toFixed(2) + '</td>' +
                '</tr>';
        }

        html += '<div class="factura-card">' +
            '<h3>Compra #' + (historial.length - i) + '</h3>' +
            '<p class="fecha">Fecha: ' + fecha + ' | Usuario: ' + emailMostrar + '</p>' +
            '<p><strong>Referencia:</strong> ' + referencia + '</p>' +
            '<table>' +
            '<thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th></tr></thead>' +
            '<tbody>' + filas + '</tbody>' +
            '</table>' +
            '<p class="total">Total: Bs. ' + compra.total.toFixed(2) + '</p>' +
            '<div class="datos-pago">' +
            '<strong>Datos del Pago:</strong><br>' +
            'Banco: ' + compra.pago.banco + '<br>' +
            'Telefono: ' + compra.pago.telefono + '<br>' +
            'Cedula: ' + compra.pago.cedula +
            '</div>' +
            '</div>';
    }

    contenedor.innerHTML = html;
}

function mostrarTab(tab) {
    var buttons = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove('active');
    }
    var contents = document.querySelectorAll('.tab-content');
    for (var i = 0; i < contents.length; i++) {
        contents[i].classList.remove('active');
    }

    if (tab === 'productos') {
        document.querySelector('.tab-btn:nth-child(1)').classList.add('active');
    } else if (tab === 'ventas') {
        document.querySelector('.tab-btn:nth-child(2)').classList.add('active');
    } else if (tab === 'usuarios') {
        document.querySelector('.tab-btn:nth-child(3)').classList.add('active');
    } else if (tab === 'lealtad') {
        document.querySelector('.tab-btn:nth-child(4)').classList.add('active');
    }
    document.getElementById('tab-' + tab).classList.add('active');

    if (tab === 'ventas') {
        dibujarHistorial();
    } else if (tab === 'usuarios') {
        renderizarUsuarios();
    } else if (tab === 'lealtad') {
        cargarTabLealtad();
    }
}

// Obtener usuarios desde localStorage
function obtenerUsuarios() {
    var json = localStorage.getItem('usuarios');
    return json ? JSON.parse(json) : [];
}

// Renderizar lista de usuarios
function renderizarUsuarios() {
    var usuarios = obtenerUsuarios();
    var contenedor = document.getElementById('lista-usuarios');

    if (usuarios.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No hay usuarios registrados.</p>';
        return;
    }

    var html = '';
    for (var i = 0; i < usuarios.length; i++) {
        var usuario = usuarios[i];
        var tipo = 'Usuario';
        var claseTipo = 'tipo-usuario';

        if (usuario.esAdmin) {
            tipo = 'Administrador';
            claseTipo = 'tipo-admin';
        } else if (usuario.esCaja) {
            tipo = 'Caja';
            claseTipo = 'tipo-caja';
        }

        html += '<div class="usuario-card">' +
            '<div class="usuario-info">' +
            '<h4>' + usuario.nombre + '</h4>' +
            '<p>' + usuario.email + '</p>' +
            '</div>' +
            '<span class="tipo-badge ' + claseTipo + '">' + tipo + '</span>' +
            '</div>';
    }
    contenedor.innerHTML = html;
}

// Gestion del programa de lealtad
var PROMOCIONES_LEALTAD_DEFAULT = [
    { id: 'promo_pizza', nombre: 'Pizza Margarita GRATIS', descripcion: '¡Obtén una pizza Margarita completamente gratis!', imagen: 'imagenes/pizza-margarita.jpg', puntosRequeridos: 200, descuento: '100% en Pizza Margarita', tipo: 'producto_gratis' },
    { id: 'promo_5', nombre: '5% de descuento', descripcion: 'Aplica un 5% de descuento en cualquier compra.', imagen: 'imagenes/logo cafetin.jpg', puntosRequeridos: 100, descuento: '5%', tipo: 'porcentaje' },
    { id: 'promo_10', nombre: '10% de descuento', descripcion: 'Disfruta de un 10% de descuento.', imagen: 'imagenes/cafe.jpg', puntosRequeridos: 250, descuento: '10%', tipo: 'porcentaje' },
    { id: 'promo_15', nombre: '15% de descuento', descripcion: 'Ahorra con un 15% de descuento.', imagen: 'imagenes/hamburguesa clasica.webp', puntosRequeridos: 500, descuento: '15%', tipo: 'porcentaje' },
    { id: 'promo_20', nombre: '20% de descuento VIP', descripcion: 'Descuento exclusivo del 20% para clientes Oro/Platino.', imagen: 'imagenes/tequeños.webp', puntosRequeridos: 1000, descuento: '20%', tipo: 'porcentaje' },
    { id: 'promo_empanadas', nombre: 'Empanadas x2 al precio de 1', descripcion: 'Dos órdenes de empanadas al precio de una.', imagen: 'imagenes/empanadas.webp', puntosRequeridos: 180, descuento: '50% en Empanadas', tipo: 'producto_promo' },
    { id: 'promo_batido', nombre: 'Batido GRATIS', descripcion: 'Un batido de frutas completamente gratis.', imagen: 'imagenes/batidos.jpg', puntosRequeridos: 120, descuento: '100% en Batido', tipo: 'producto_gratis' },
    { id: 'promo_cafe', nombre: 'Café del día GRATIS', descripcion: 'Canjea tus puntos por un café recién hecho.', imagen: 'imagenes/cafe.jpg', puntosRequeridos: 80, descuento: '100% en Café', tipo: 'producto_gratis' },
    { id: 'promo_25', nombre: '25% Mega Descuento', descripcion: '¡25% en toda tu compra!', imagen: 'imagenes/rollos primavera.jpg', puntosRequeridos: 1500, descuento: '25%', tipo: 'porcentaje' }
];

function obtenerPromocionesLealtad() {
    var json = localStorage.getItem('lealtad_promociones');
    if (json) { try { return JSON.parse(json); } catch (e) {} }
    return JSON.parse(JSON.stringify(PROMOCIONES_LEALTAD_DEFAULT));
}

function guardarPromocionesLealtad(promos) {
    localStorage.setItem('lealtad_promociones', JSON.stringify(promos));
}

function cargarTabLealtad() {
    // Cargar puntos por bolivar
    var pxd = parseFloat(localStorage.getItem('lealtad_puntosPorDolar') || '1');
    document.getElementById('lealtad-pxd').value = pxd;
    // Resetear formulario
    cancelarEdicion();
    renderizarPromocionesAdmin();
}

function guardarPuntosPorDolar() {
    var val = parseFloat(document.getElementById('lealtad-pxd').value);
    if (isNaN(val) || val <= 0) { alert('Ingrese un valor válido mayor que 0.'); return; }
    localStorage.setItem('lealtad_puntosPorDolar', val);
    alert('Puntos por bolivar actualizados a: ' + val);
}

function renderizarPromocionesAdmin() {
    var promos = obtenerPromocionesLealtad();
    var contenedor = document.getElementById('lista-promociones');
    if (promos.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No hay promociones configuradas.</p>';
        return;
    }
    var html = '';
    for (var i = 0; i < promos.length; i++) {
        var p = promos[i];
        console.log("p.imagen=", p.imagen);
        html += '<div class="producto-card">' +
            '<img src="' + p.imagen + '" alt="' + p.nombre + '" onerror="this.src=\'https://via.placeholder.com/80x60?text=Img\'">' +
            '<div class="producto-info">' +
            '<h4>' + p.nombre + '</h4>' +
            '<p>' + p.descripcion + '</p>' +
            '<p><strong>Puntos:</strong> ' + p.puntosRequeridos + ' &nbsp; <strong>Descuento:</strong> ' + p.descuento + ' &nbsp; <strong>Tipo:</strong> ' + p.tipo + '</p>' +
            '</div>' +
            '<button class="btn-agregar" style="margin-right:6px;" onclick="editarPromocion(' + i + ')">Editar</button>' +
            '<button class="btn-eliminar" onclick="eliminarPromocion(' + i + ')">Eliminar</button>' +
            '</div>';
    }
    contenedor.innerHTML = html;
}

function editarPromocion(index) {
    var promos = obtenerPromocionesLealtad();
    var p = promos[index];
    document.getElementById('promo-edit-index').value = index;
    document.getElementById('promo-id').value = p.id;
    document.getElementById('promo-nombre').value = p.nombre;
    document.getElementById('promo-descripcion').value = p.descripcion;
    document.getElementById('promo-imagen').value = p.imagen;
    document.getElementById('promo-puntos').value = p.puntosRequeridos;
    document.getElementById('promo-descuento').value = p.descuento;
    document.getElementById('promo-tipo').value = p.tipo;
    document.getElementById('titulo-form-promo').textContent = 'Editar Promoción';
    document.getElementById('promo-id').disabled = true;
}

function cancelarEdicion() {
    document.getElementById('promo-edit-index').value = '-1';
    document.getElementById('promo-id').value = '';
    document.getElementById('promo-nombre').value = '';
    document.getElementById('promo-descripcion').value = '';
    document.getElementById('promo-imagen').value = '';
    document.getElementById('promo-puntos').value = '';
    document.getElementById('promo-descuento').value = '';
    document.getElementById('promo-tipo').value = 'producto_gratis';
    document.getElementById('titulo-form-promo').textContent = 'Agregar Promoción';
    document.getElementById('promo-id').disabled = false;
}

function guardarPromocion() {
    var idx = parseInt(document.getElementById('promo-edit-index').value);
    var id = document.getElementById('promo-id').value.trim().replace(/\s+/g, '_');
    var nombre = document.getElementById('promo-nombre').value.trim();
    var descripcion = document.getElementById('promo-descripcion').value.trim();
    var imagen = document.getElementById('promo-imagen').value.trim();
    var puntos = parseInt(document.getElementById('promo-puntos').value);
    var descuento = document.getElementById('promo-descuento').value.trim();
    var tipo = document.getElementById('promo-tipo').value;

    if (!nombre || isNaN(puntos) || puntos < 1) {
        alert('Por favor complete al menos el nombre y los puntos requeridos.');
        return;
    }

    var promos = obtenerPromocionesLealtad();

    if (idx === -1) {
        // Nueva promoción
        if (!id) { alert('Ingrese un ID único.'); return; }
        promos.push({ id: id, nombre: nombre, descripcion: descripcion, imagen: imagen || 'logo cafetin.jpg', puntosRequeridos: puntos, descuento: descuento, tipo: tipo });
        alert('Promoción agregada.');
    } else {
        // Editar
        promos[idx].nombre = nombre;
        promos[idx].descripcion = descripcion;
        promos[idx].imagen = imagen || promos[idx].imagen;
        promos[idx].puntosRequeridos = puntos;
        promos[idx].descuento = descuento;
        promos[idx].tipo = tipo;
        alert('Promoción actualizada.');
    }

    guardarPromocionesLealtad(promos);
    cancelarEdicion();
    renderizarPromocionesAdmin();
}

function eliminarPromocion(index) {
    if (!confirm('¿Eliminar esta promoción?')) return;
    var promos = obtenerPromocionesLealtad();
    promos.splice(index, 1);
    guardarPromocionesLealtad(promos);
    renderizarPromocionesAdmin();
}

inicializarProductos();
renderizarProductos();