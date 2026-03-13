function obtenerDatosPago() {
    const json = sessionStorage.getItem('datosPago');
    return json ? JSON.parse(json) : null;
}

function dibujarFactura() {
    const datosPago = obtenerDatosPago();
    const contenedor = document.getElementById('detalle-productos');

    // Rellenar datos del pago
    if (datosPago) {
        document.getElementById('banco').textContent = datosPago.banco || 'Venezuela';
        document.getElementById('telefono').textContent = datosPago.telefono || '0412-5554963';
        document.getElementById('cedula').textContent = datosPago.cedula || 'V-31946402';
        document.getElementById('referencia').textContent = datosPago.referencia || '-';
        document.getElementById('fecha').textContent = datosPago.fecha || '-';
    }

    // Obtener productos: primero de datosPago.productos, luego sessionStorage carrito
    let productos = (datosPago && datosPago.productos && datosPago.productos.length > 0) ?
        datosPago.productos :
        (JSON.parse(sessionStorage.getItem('carrito') || '[]'));

    if (!productos || productos.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No se encontraron productos para esta factura.</p>';
        document.getElementById('puntos-seccion').innerHTML = '';
        return;
    }

    let total = 0;
    const filas = productos.map(function(item) {
        const sub = item.precio * item.cantidad;
        total += sub;
        const precioUnit = item.precioText || ('Bs. ' + parseFloat(item.precio).toFixed(2));
        return '<tr>' +
            '<td>' + item.nombre + '</td>' +
            '<td>' + precioUnit + '</td>' +
            '<td style="text-align:center">' + item.cantidad + '</td>' +
            '<td>Bs. ' + sub.toFixed(2) + '</td>' +
            '</tr>';
    }).join('');

    contenedor.innerHTML =
        '<table>' +
        '<thead><tr>' +
        '<th>Producto</th>' +
        '<th>Precio unitario</th>' +
        '<th style="text-align:center">Cant.</th>' +
        '<th>Subtotal</th>' +
        '</tr></thead>' +
        '<tbody>' + filas + '</tbody>' +
        '<tfoot>' +
        '<tr class="fila-total">' +
        '<td colspan="3">Total a pagar</td>' +
        '<td>Bs. ' + total.toFixed(2) + '</td>' +
        '</tr>' +
        '</tfoot>' +
        '</table>';

    // Calcular y mostrar puntos ganados
    const ptsGanados = Math.floor(total);
    document.getElementById('puntos-seccion').innerHTML =
        '<div class="puntos-banner">' +
        '<div class="pts-num">+' + ptsGanados + '</div>' +
        '<div class="pts-texto">' +
        '<h4>¡Puntos de Lealtad Ganados!</h4>' +
        '<p>Has acumulado <strong>' + ptsGanados + ' puntos</strong> con esta compra (Bs. 1 = 1 punto).<br>' +
        'Visita tu perfil de lealtad para canjearlos por descuentos.</p>' +
        '</div>' +
        '</div>';
}

dibujarFactura();