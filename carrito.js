var cuponAplicado = null; // { codigo, descuento, tipo, promoNombre }

function obtenerCarrito() {
    const json = sessionStorage.getItem('carrito');
    return json ? JSON.parse(json) : [];
}

function guardarCarrito(carrito) {
    sessionStorage.setItem('carrito', JSON.stringify(carrito));
}

const params = new URLSearchParams(window.location.search);
const prod = params.get('producto');
const prec = params.get('precio');
const precText = params.get('precioText') || '';
const cant = parseInt(params.get('cantidad'), 10) || 1;
if (prod) {
    const carrito = obtenerCarrito();
    carrito.push({
        nombre: prod,
        precio: parseFloat(prec) || 0,
        precioText: precText,
        cantidad: cant
    });
    guardarCarrito(carrito);
}

function eliminarItem(index) {
    const carrito = obtenerCarrito();
    carrito.splice(index, 1);
    guardarCarrito(carrito);
    // Si se queda vacío, quitar cupón
    if (carrito.length === 0) { cuponAplicado = null; }
    dibujarFactura();
}

function calcularDescuento(total) {
    if (!cuponAplicado) return 0;
    const desc = cuponAplicado.descuento;
    // Intentar extraer porcentaje
    const match = desc.match(/(\d+)%/);
    if (match) {
        return total * (parseInt(match[1]) / 100);
    }
    // Si es 100% en producto específico, no aplicamos descuento al total aquí
    // (se muestra como nota)
    return 0;
}

function dibujarFactura() {
    const carrito = obtenerCarrito();
    const detalleEl = document.getElementById('detalle');
    const cuponSection = document.getElementById('cupon-section');
    const totalBox = document.getElementById('total-box');

    if (carrito.length === 0) {
        detalleEl.textContent = 'No hay productos en la factura.';
        cuponSection.style.display = 'none';
        totalBox.style.display = 'none';
        return;
    }

    cuponSection.style.display = 'block';
    totalBox.style.display = 'block';

    let total = 0;
    const filas = carrito.map((item, index) => {
        const sub = item.precio * item.cantidad;
        total += sub;
        return `<tr>
                    <td>${item.nombre}</td>
                    <td>${item.precioText || 'Bs. '+item.precio.toFixed(2)}</td>
                    <td>${item.cantidad}</td>
                    <td>Bs. ${sub.toFixed(2)}</td>
                    <td><button class="btn-eliminar-item" onclick="eliminarItem(${index})">🗑 Eliminar</button></td>
                </tr>`;
    }).join('');

    detalleEl.innerHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>Producto</th><th>Precio unidad</th>
                            <th>Cantidad</th><th>Subtotal</th><th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filas}
                    </tbody>
                </table>
            `;

    // Calcular total con descuento
    const descuento = calcularDescuento(total);
    const totalFinal = total - descuento;

    let totalHtml = `<strong>Subtotal: Bs. ${total.toFixed(2)}</strong>`;
    if (cuponAplicado && descuento > 0) {
        totalHtml += `<br><span style="color:#2e7d32;">Descuento (${cuponAplicado.descuento}): -Bs. ${descuento.toFixed(2)}</span>`;
        totalHtml += `<br><strong style="font-size:1.1em;color:#1565c0;">Total a pagar: Bs. ${totalFinal.toFixed(2)}</strong>`;
    } else if (cuponAplicado) {
        totalHtml += `<br><span style="color:#2e7d32;">Cupón aplicado: ${cuponAplicado.promoNombre} (${cuponAplicado.descuento})</span>`;
        totalHtml += `<br><strong style="font-size:1.1em;color:#1565c0;">Total a pagar: Bs. ${totalFinal.toFixed(2)}</strong>`;
    } else {
        totalHtml += `<br><strong style="font-size:1.1em;color:#1565c0;">Total a pagar: Bs. ${total.toFixed(2)}</strong>`;
    }
    document.getElementById('total-display').innerHTML = totalHtml;
}

// Funciones de cupones de descuento
function obtenerCuponesUsuario() {
    const usuarioJson = sessionStorage.getItem('usuarioActual');
    if (!usuarioJson) return [];
    const usuario = JSON.parse(usuarioJson);
    const keyC = 'cupones_' + usuario.email;
    return JSON.parse(localStorage.getItem(keyC) || '[]');
}

function marcarCuponUsado(codigo) {
    const usuarioJson = sessionStorage.getItem('usuarioActual');
    if (!usuarioJson) return;
    const usuario = JSON.parse(usuarioJson);
    const keyC = 'cupones_' + usuario.email;
    const cupones = JSON.parse(localStorage.getItem(keyC) || '[]');
    for (let i = 0; i < cupones.length; i++) {
        if (cupones[i].codigo === codigo) {
            cupones[i].usado = true;
            break;
        }
    }
    localStorage.setItem(keyC, JSON.stringify(cupones));
}

function aplicarCupon() {
    const codigo = document.getElementById('cupon-input').value.trim().toUpperCase();
    const msgEl = document.getElementById('cupon-msg');
    if (!codigo) { msgEl.innerHTML = '<span class="cupon-error">Ingresa un código.</span>'; return; }

    const cupones = obtenerCuponesUsuario();
    const cupon = cupones.find(c => c.codigo === codigo && !c.usado);

    if (!cupon) {
        msgEl.innerHTML = '<span class="cupon-error">Código inválido, ya usado o no pertenece a tu cuenta.</span>';
        return;
    }

    cuponAplicado = {
        codigo: cupon.codigo,
        descuento: cupon.descuento,
        promoNombre: cupon.promo
    };

    msgEl.innerHTML = '<span class="cupon-aplicado"> Cupón aplicado: ' + cupon.promo + ' (' + cupon.descuento + ')</span>';
    document.getElementById('cupon-input').disabled = true;
    document.getElementById('btn-quitar').style.display = 'inline-block';
    // Guardar cupón aplicado en sessionStorage para confirmar-pago
    sessionStorage.setItem('cuponAplicado', JSON.stringify(cuponAplicado));
    dibujarFactura();
}

function quitarCupon() {
    cuponAplicado = null;
    sessionStorage.removeItem('cuponAplicado');
    document.getElementById('cupon-input').value = '';
    document.getElementById('cupon-input').disabled = false;
    document.getElementById('btn-quitar').style.display = 'none';
    document.getElementById('cupon-msg').innerHTML = '';
    dibujarFactura();
}

document.getElementById('vaciar').addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('carrito');
    cuponAplicado = null;
    sessionStorage.removeItem('cuponAplicado');
    dibujarFactura();
});

document.getElementById('terminar').addEventListener('click', function(e) {
    e.preventDefault();
    const carrito = obtenerCarrito();

    if (carrito.length === 0) {
        alert('No hay productos en el carrito. Agregue productos primero.');
        return;
    }

    // Si hay cupón aplicado, marcarlo como usado
    if (cuponAplicado) {
        marcarCuponUsado(cuponAplicado.codigo);
    }

    window.location.href = 'confirmar-pago.html';
});

// Restaurar cupón si venía de antes
const cuponGuardado = sessionStorage.getItem('cuponAplicado');
if (cuponGuardado) {
    try {
        cuponAplicado = JSON.parse(cuponGuardado);
        document.getElementById('cupon-input').value = cuponAplicado.codigo;
        document.getElementById('cupon-input').disabled = true;
        document.getElementById('btn-quitar').style.display = 'inline-block';
        document.getElementById('cupon-msg').innerHTML =
            '<span class="cupon-aplicado"> Cupón aplicado: ' + cuponAplicado.promoNombre + ' (' + cuponAplicado.descuento + ')</span>';
    } catch (e) { cuponAplicado = null; }
}

dibujarFactura();