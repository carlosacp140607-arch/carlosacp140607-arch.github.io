// Obtener todas las compras
function obtenerTodasLasCompras() {
    var todasLasCompras = [];

    for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.indexOf('historialCompras_') === 0) {
            var json = localStorage.getItem(key);
            if (json) {
                var historialUsuario = JSON.parse(json);
                var emailUsuario = key.replace('historialCompras_', '');
                for (var j = 0; j < historialUsuario.length; j++) {
                    historialUsuario[j].emailUsuario = emailUsuario;
                    todasLasCompras.push(historialUsuario[j]);
                }
            }
        }
    }

    return todasLasCompras;
}

// Aprobar compra
function aprobarCompra(index, emailUsuario) {
    if (!confirm('¿Aprobar esta compra?')) return;

    var keyHistorial = 'historialCompras_' + emailUsuario;
    var json = localStorage.getItem(keyHistorial);
    var historial = json ? JSON.parse(json) : [];

    var compraFecha = comprasFiltradas[index].fecha;
    for (var i = 0; i < historial.length; i++) {
        if (historial[i].fecha === compraFecha) {
            historial[i].estado = 'aprobado';
            break;
        }
    }

    localStorage.setItem(keyHistorial, JSON.stringify(historial));
    cargarCompras();
}

// Rechazar compra
function rechazarCompra(index, emailUsuario) {
    if (!confirm('¿Rechazar esta compra?')) return;

    var keyHistorial = 'historialCompras_' + emailUsuario;
    var json = localStorage.getItem(keyHistorial);
    var historial = json ? JSON.parse(json) : [];

    var compraFecha = comprasFiltradas[index].fecha;
    for (var i = 0; i < historial.length; i++) {
        if (historial[i].fecha === compraFecha) {
            historial[i].estado = 'rechazado';
            break;
        }
    }

    localStorage.setItem(keyHistorial, JSON.stringify(historial));
    cargarCompras();
}

var comprasFiltradas = [];

// Cargar y mostrar compras
function cargarCompras() {
    var compras = obtenerTodasLasCompras();
    var filtro = document.getElementById('filtro-estado').value;

    // Filtrar por estado
    if (filtro !== 'todos') {
        compras = compras.filter(function(c) {
            return (c.estado || 'pendiente') === filtro;
        });
    }

    // Ordenar por fecha (más reciente primero)
    compras.sort(function(a, b) { return new Date(b.fecha) - new Date(a.fecha); });
    comprasFiltradas = compras;

    var contenedor = document.getElementById('lista-compras');

    // Calcular estadísticas de hoy
    var hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    var comprasHoy = compras.filter(function(c) {
        var fechaCompra = new Date(c.fecha);
        fechaCompra.setHours(0, 0, 0, 0);
        return fechaCompra.getTime() === hoy.getTime();
    });

    document.getElementById('total-hoy').textContent = comprasHoy.length;
    var ingresosHoy = 0;
    for (var i = 0; i < comprasHoy.length; i++) {
        if (comprasHoy[i].estado === 'aprobado') {
            ingresosHoy += comprasHoy[i].total;
        }
    }
    document.getElementById('ingresos-hoy').textContent = 'Bs. ' + ingresosHoy.toFixed(2);

    var pendientes = compras.filter(function(c) {
        return (c.estado || 'pendiente') === 'pendiente';
    });
    document.getElementById('pendientes').textContent = pendientes.length;

    if (compras.length === 0) {
        contenedor.innerHTML = '<p class="mensaje-vacio">No hay compras registradas.</p>';
        return;
    }

    var html = '';
    for (var i = 0; i < compras.length; i++) {
        var compra = compras[i];
        var fecha = new Date(compra.fecha);
        var fechaStr = fecha.toLocaleDateString('es-VE') + ' ' + fecha.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
        var estado = compra.estado || 'pendiente';
        var emailMostrar = compra.emailUsuario || 'invitado';
        var referencia = compra.referencia || 'Sin referencia';

        var filas = '';
        for (var j = 0; j < compra.productos.length; j++) {
            var item = compra.productos[j];
            filas += '<tr>' +
                '<td>' + item.nombre + '</td>' +
                '<td>' + item.cantidad + '</td>' +
                '<td>Bs. ' + (item.precio * item.cantidad).toFixed(2) + '</td>' +
                '</tr>';
        }

        var botonesAccion = '';
        if (estado === 'pendiente') {
            botonesAccion = '<button onclick="aprobarCompra(' + i + ', \'' + emailMostrar + '\')" style="background:#4caf50;color:#fff;padding:8px 15px;border:none;border-radius:4px;cursor:pointer;margin-right:10px;">✓ Aprobar</button>' +
                '<button onclick="rechazarCompra(' + i + ', \'' + emailMostrar + '\')" style="background:#f44336;color:#fff;padding:8px 15px;border:none;border-radius:4px;cursor:pointer;">✗ Rechazar</button>';
        } else if (estado === 'aprobado') {
            botonesAccion = '<span style="color:#4caf50;font-weight:bold;">✓ Aprobado</span>';
        } else {
            botonesAccion = '<span style="color:#f44336;font-weight:bold;">✗ Rechazado</span>';
        }

        html += '<div class="compra-card">' +
            '<div class="compra-header">' +
            '<h3>Compra #' + (compras.length - i) + '</h3>' +
            '<span style="color:#777;">' + fechaStr + '</span>' +
            '</div>' +
            '<div class="compra-info">' +
            '<div class="info-box">' +
            '<label>Cliente:</label>' +
            '<span>' + emailMostrar + '</span>' +
            '</div>' +
            '<div class="info-box">' +
            '<label>Estado:</label>' +
            '<span style="font-weight:bold;color:' + (estado === 'aprobado' ? '#4caf50' : estado === 'rechazado' ? '#f44336' : '#e65100') + ';">' + estado.toUpperCase() + '</span>' +
            '</div>' +
            '</div>' +
            '<table>' +
            '<thead><tr><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr></thead>' +
            '<tbody>' + filas + '</tbody>' +
            '</table>' +
            '<p class="total">Total: Bs. ' + compra.total.toFixed(2) + '</p>' +
            '<div class="datos-pago">' +
            '<h4>Datos del Pago:</h4>' +
            '<p><strong>Banco:</strong> ' + compra.pago.banco + '</p>' +
            '<p><strong>Teléfono:</strong> ' + compra.pago.telefono + '</p>' +
            '<p><strong>Cédula:</strong> ' + compra.pago.cedula + '</p>' +
            '<div class="referencia">Referencia: ' + referencia + '</div>' +
            '</div>' +
            '<div style="margin-top:15px;text-align:right;">' + botonesAccion + '</div>' +
            '</div>';
    }

    contenedor.innerHTML = html;
}

// Cargar compras al iniciar
cargarCompras();

// Actualizar cada 30 segundos
setInterval(cargarCompras, 30000);