// Obtener datos del carrito desde sessionStorage
function obtenerCarrito() {
    const json = sessionStorage.getItem('carrito');
    return json ? JSON.parse(json) : [];
}

// Obtener usuario actual
function obtenerUsuarioActual() {
    const json = sessionStorage.getItem('usuarioActual');
    return json ? JSON.parse(json) : null;
}

// Obtener cupón aplicado desde sessionStorage
function obtenerCupon() {
    const json = sessionStorage.getItem('cuponAplicado');
    if (!json) return null;
    try { return JSON.parse(json); } catch (e) { return null; }
}

function calcularDescuentoCupon(total, cupon) {
    if (!cupon) return 0;
    const match = cupon.descuento.match(/(\d+)%/);
    if (match) return total * (parseInt(match[1]) / 100);
    return 0;
}

// Renderizar resumen de productos
function renderizarResumen() {
    const carrito = obtenerCarrito();
    const contenedor = document.getElementById('resumen-productos');

    if (carrito.length === 0) {
        contenedor.innerHTML = '<p>No hay productos en el carrito.</p>';
        return;
    }

    let total = 0;
    const filas = carrito.map(function(item) {
        const sub = item.precio * item.cantidad;
        total += sub;
        return '<tr>' +
            '<td>' + item.nombre + '</td>' +
            '<td>' + item.cantidad + '</td>' +
            '<td>Bs. ' + sub.toFixed(2) + '</td>' +
            '</tr>';
    }).join('');

    const cupon = obtenerCupon();
    const descuento = calcularDescuentoCupon(total, cupon);
    const totalFinal = total - descuento;

    let tfoot = '';
    if (cupon && descuento > 0) {
        tfoot = '<tr><td colspan="2">Subtotal:</td><td>Bs. ' + total.toFixed(2) + '</td></tr>' +
            '<tr><td colspan="2" style="color:#2e7d32;">Descuento (' + cupon.descuento + '):</td><td style="color:#2e7d32;">-Bs. ' + descuento.toFixed(2) + '</td></tr>' +
            '<tr><td colspan="2" class="total">Total:</td><td class="total">Bs. ' + totalFinal.toFixed(2) + '</td></tr>';
    } else if (cupon) {
        tfoot = '<tr><td colspan="2">Cupón: ' + cupon.promoNombre + '</td><td style="color:#2e7d32;">' + cupon.descuento + '</td></tr>' +
            '<tr><td colspan="2" class="total">Total:</td><td class="total">Bs. ' + totalFinal.toFixed(2) + '</td></tr>';
    } else {
        tfoot = '<tr><td colspan="2" class="total">Total:</td><td class="total">Bs. ' + total.toFixed(2) + '</td></tr>';
    }

    contenedor.innerHTML = '<table>' +
        '<thead><tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr></thead>' +
        '<tbody>' + filas + '</tbody>' +
        '<tfoot>' + tfoot + '</tfoot>' +
        '</table>';

    document.getElementById('monto').textContent = 'Bs. ' + totalFinal.toFixed(2);
}

// Guardar compra con referencia
document.getElementById('formPago').addEventListener('submit', function(e) {
    e.preventDefault();

    const referencia = document.getElementById('referencia').value.trim();
    if (!referencia) {
        alert('Por favor ingrese el número de referencia bancaria.');
        return;
    }

    const carrito = obtenerCarrito();
    const usuario = obtenerUsuarioActual();

    if (carrito.length === 0) {
        alert('No hay productos en el carrito.');
        window.location.href = 'catalogo.html';
        return;
    }

    // Calcular total con descuento de cupón
    let totalBruto = 0;
    carrito.forEach(function(item) {
        totalBruto += item.precio * item.cantidad;
    });
    const cuponPago = obtenerCupon();
    const descuentoPago = calcularDescuentoCupon(totalBruto, cuponPago);
    const total = totalBruto - descuentoPago;

    // Limpiar cupón de sessionStorage
    sessionStorage.removeItem('cuponAplicado');

    // Obtener historial del usuario
    const emailUsuario = usuario ? usuario.email : 'invitado';
    const keyHistorial = 'historialCompras_' + emailUsuario;
    const historialJson = localStorage.getItem(keyHistorial);
    const historial = historialJson ? JSON.parse(historialJson) : [];

    // Agregar nueva compra con referencia
    historial.push({
        fecha: new Date().toISOString(),
        productos: carrito,
        total: total,
        referencia: referencia,
        estado: 'pendiente', // Estado para verificación de caja
        pago: {
            banco: 'Venezuela',
            telefono: '0412-5554963',
            cedula: 'V-31946402'
        }
    });

    // Guardar historial
    localStorage.setItem(keyHistorial, JSON.stringify(historial));

    // Limpiar carrito
    sessionStorage.removeItem('carrito');

    // Mostrar mensaje de éxito
    alert('Pago confirmado. Su número de referencia es: ' + referencia + '\n\nEl personal de caja verificará su pago.');

    // Guardar los datos del pago para la factura (incluyendo productos)
    const datosPago = {
        banco: 'Venezuela',
        telefono: '0412-5554963',
        cedula: 'V-31946402',
        referencia: referencia,
        total: total,
        fecha: new Date().toLocaleString('es-VE'),
        productos: carrito
    };
    sessionStorage.setItem('datosPago', JSON.stringify(datosPago));

    // Redirigir a la factura
    window.location.href = 'factura.html';
});

// Renderizar al cargar
renderizarResumen();

// Verificar si hay productos en el carrito al cargar la pagina
window.onload = function() {
    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
        alert('No hay productos en el carrito. Agregue productos primero.');
        window.location.href = 'catalogo.html';
    }
};