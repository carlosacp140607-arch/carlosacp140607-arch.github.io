// Función para obtener el historial del usuario actual
function obtenerHistorialUsuario() {
    const usuarioActual = JSON.parse(sessionStorage.getItem('usuarioActual') || 'null');
    if (!usuarioActual) {
        return [];
    }

    const keyHistorial = 'historialCompras_' + usuarioActual.email;
    const json = localStorage.getItem(keyHistorial);
    return json ? JSON.parse(json) : [];
}

// Función para dibujar el historial
function dibujarHistorial() {
    const historial = obtenerHistorialUsuario();
    const contenedor = document.getElementById('historial');
    const usuarioActual = JSON.parse(sessionStorage.getItem('usuarioActual') || 'null');

    if (!usuarioActual) {
        contenedor.innerHTML = '<p class="mensaje-vacio">Debe iniciar sesión para ver su historial.</p>';
        return;
    }

    if (historial.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No has realizado compras aún.</p>';
        return;
    }

    // Ordenar por fecha (más reciente primero)
    historial.sort(function(a, b) { return new Date(b.fecha) - new Date(a.fecha); });

    const html = historial.map(function(compra, index) {
        const fecha = new Date(compra.fecha).toLocaleString('es-VE');
        const referencia = compra.referencia || 'Sin referencia';
        const filas = compra.productos.map(function(item) {
            return '<tr>' +
                '<td>' + item.nombre + '</td>' +
                '<td>' + (item.precioText || 'Bs. ' + item.precio.toFixed(2)) + '</td>' +
                '<td>' + item.cantidad + '</td>' +
                '<td>Bs. ' + (item.precio * item.cantidad).toFixed(2) + '</td>' +
                '</tr>';
        }).join('');

        return '<div class="factura-card">' +
            '<h3>Compra #' + (historial.length - index) + '</h3>' +
            '<p class="fecha">Fecha: ' + fecha + '</p>' +
            '<p><strong>Referencia:</strong> ' + referencia + '</p>' +
            '<table>' +
            '<thead><tr><th>Producto</th><th>Precio unidad</th><th>Cantidad</th><th>Subtotal</th></tr></thead>' +
            '<tbody>' + filas + '</tbody>' +
            '</table>' +
            '<p class="total">Total: Bs. ' + compra.total.toFixed(2) + '</p>' +
            '<div class="datos-pago">' +
            '<strong>Datos del Pago:</strong><br>' +
            'Banco: ' + compra.pago.banco + '<br>' +
            'Teléfono: ' + compra.pago.telefono + '<br>' +
            'Cédula: ' + compra.pago.cedula +
            '</div>' +
            '</div>';
    }).join('');

    contenedor.innerHTML = html;
}

dibujarHistorial();