// Configuracion - Lee puntos por bolivar desde localStorage (configurable por el admin)
const PUNTOS_POR_DOLAR = parseFloat(localStorage.getItem('lealtad_puntosPorDolar') || '1');

const NIVELES = [{
    nombre: 'Bronce',
    clase: 'nivel-bronce',
    minPuntos: 0,
    maxPuntos: 499
}, {
    nombre: 'Plata',
    clase: 'nivel-plata',
    minPuntos: 500,
    maxPuntos: 1499
}, {
    nombre: 'Oro',
    clase: 'nivel-oro',
    minPuntos: 1500,
    maxPuntos: 2999
}, {
    nombre: 'Platino',
    clase: 'nivel-platino',
    minPuntos: 3000,
    maxPuntos: Infinity
}];

// Promociones canjeables
const PROMOCIONES_DEFAULT = [{
    id: 'promo_pizza',
    nombre: 'Pizza Margherita GRATIS',
    descripcion: '¡Obtén una pizza Margherita completamente gratis en tu próxima compra!',
    imagen: 'imagenes/pizza-margarita.jpg',
    puntosRequeridos: 200,
    descuento: '100% en Pizza Margherita',
    tipo: 'producto_gratis'
}, {
    id: 'promo_5',
    nombre: '5% de descuento',
    descripcion: 'Aplica un 5% de descuento en cualquier compra del catálogo.',
    imagen: 'imagenes/logo cafetin.jpg',
    puntosRequeridos: 100,
    descuento: '5%',
    tipo: 'porcentaje'
}, {
    id: 'promo_10',
    nombre: '10% de descuento',
    descripcion: 'Disfruta de un 10% de descuento en tu próxima compra.',
    imagen: 'imagenes/cafe.jpg',
    puntosRequeridos: 250,
    descuento: '10%',
    tipo: 'porcentaje'
}, {
    id: 'promo_15',
    nombre: '15% de descuento',
    descripcion: 'Ahorra más con un 15% de descuento en cualquier producto.',
    imagen: 'imagenes/hamburguesa clasica.webp',
    puntosRequeridos: 500,
    descuento: '15%',
    tipo: 'porcentaje'
}, {
    id: 'promo_20',
    nombre: '20% de descuento VIP',
    descripcion: 'Descuento exclusivo del 20% para clientes nivel Oro y Platino.',
    imagen: 'imagenes/tequeños.webp',
    puntosRequeridos: 1000,
    descuento: '20%',
    tipo: 'porcentaje'
}, {
    id: 'promo_empanadas',
    nombre: 'Empanadas x2 al precio de 1',
    descripcion: 'Obtén dos órdenes de empanadas al precio de una.',
    imagen: 'imagenes/empanadas.webp',
    puntosRequeridos: 180,
    descuento: '50% en Empanadas',
    tipo: 'producto_promo'
}, {
    id: 'promo_batido',
    nombre: 'Batido GRATIS',
    descripcion: 'Un batido de frutas completamente gratis con tu próxima compra.',
    imagen: 'imagenes/batidos.jpg',
    puntosRequeridos: 120,
    descuento: '100% en Batido',
    tipo: 'producto_gratis'
}, {
    id: 'promo_cafe',
    nombre: 'Café del día GRATIS',
    descripcion: 'Canjea tus puntos por un café recién hecho sin costo adicional.',
    imagen: 'imagenes/cafe.jpg',
    puntosRequeridos: 80,
    descuento: '100% en Café',
    tipo: 'producto_gratis'
}, {
    id: 'promo_25',
    nombre: '25% Mega Descuento',
    descripcion: 'El descuento más alto disponible: ¡25% en toda tu compra!',
    imagen: 'imagenes/rollos primavera.jpg',
    puntosRequeridos: 1500,
    descuento: '25%',
    tipo: 'porcentaje'
}];

// Lee promociones desde localStorage si el admin las modifico
const PROMOCIONES = (function() {
    var guardadas = localStorage.getItem('lealtad_promociones');
    if (guardadas) {
        try {
            return JSON.parse(guardadas);
        } catch (e) {}
    }
    return PROMOCIONES_DEFAULT;
})();

// Funciones auxiliares
function getUsuario() {
    return JSON.parse(sessionStorage.getItem('usuarioActual') || 'null');
}

function getPuntosKey(email) {
    return 'puntosLealtad_' + email;
}

function getHistorialKey(email) {
    return 'historialPuntos_' + email;
}

function getPuntos(email) { 
    return parseInt(localStorage.getItem(getPuntosKey(email)) || '0', 10);
}

function setPuntos(email, pts) {
    localStorage.setItem(getPuntosKey(email), pts);
}

function getHistorialPuntos(email) { 
    return JSON.parse(localStorage.getItem(getHistorialKey(email)) || '[]');
}

function agregarMovimiento(email, movimiento) { //
    const h = getHistorialPuntos(email);
    h.unshift(movimiento);
    localStorage.setItem(getHistorialKey(email), JSON.stringify(h));
}

function calcularNivel(pts) {
    for (let i = NIVELES.length - 1; i >= 0; i--) {
        if (pts >= NIVELES[i].minPuntos) return NIVELES[i];
    }
    return NIVELES[0];
}

function generarCupon(promoId) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let cod = promoId.toUpperCase().replace('PROMO_', '').substring(0, 4) + '-';
    for (let i = 0; i < 6; i++) cod += chars[Math.floor(Math.random() * chars.length)];
    return cod;
}

// Sincronizar puntos desde historial de compras
function sincronizarPuntosDesdeCompras(email) {
    const keyHistorial = 'historialCompras_' + email;
    const compras = JSON.parse(localStorage.getItem(keyHistorial) || '[]');
    const keyPuntosSync = 'puntosSync_' + email;
    const syncData = JSON.parse(localStorage.getItem(keyPuntosSync) || '{}');

    let nuevasSincronizadas = 0;
    compras.forEach(function(compra) {
        const id = compra.referencia || compra.fecha;
        if (!syncData[id]) {
            const ptsGanados = Math.floor(compra.total * PUNTOS_POR_DOLAR);
            syncData[id] = true;
            nuevasSincronizadas += ptsGanados;
            agregarMovimiento(email, {
                fecha: compra.fecha,
                descripcion: 'Compra #' + (compra.referencia || id),
                puntos: ptsGanados,
                tipo: 'ganado'
            });
        }
    });

    if (nuevasSincronizadas > 0) {
        const actuales = getPuntos(email);
        setPuntos(email, actuales + nuevasSincronizadas);
        localStorage.setItem(keyPuntosSync, JSON.stringify(syncData));
    }
}

// Funcion principal de renderizado
function render() {
    const usuario = getUsuario();
    const app = document.getElementById('app');

    if (!usuario) {
        app.innerHTML = '<div class="sin-sesion">' +
            '🔒 Debes <a href="login.html">iniciar sesión</a> para ver tus puntos de lealtad.' +
            '</div>';
        return;
    }

    sincronizarPuntosDesdeCompras(usuario.email);

    const pts = getPuntos(usuario.email);
    const nivel = calcularNivel(pts);
    const histPuntos = getHistorialPuntos(usuario.email);

    // Progreso al siguiente nivel
    let progresoPct = 100,
        ptsSiguiente = 0,
        nombreSig = '';
    const nivelIdx = NIVELES.findIndex(n => n.nombre === nivel.nombre);
    if (nivelIdx < NIVELES.length - 1) {
        const sig = NIVELES[nivelIdx + 1];
        nombreSig = sig.nombre;
        ptsSiguiente = sig.minPuntos - pts;
        const rango = sig.minPuntos - nivel.minPuntos;
        progresoPct = Math.min(100, Math.round(((pts - nivel.minPuntos) / rango) * 100));
    }

    // ── Tarjeta superior ──
    let html = '<div class="tarjeta-puntos">' +
        '<div class="tarjeta-izq">' +
        '<h2>Bienvenido/a,</h2>' +
        '<div class="nombre-usuario">' + (usuario.nombre || usuario.email) + '</div>' +
        '<span class="nivel-badge ' + nivel.clase + '">🏅 Nivel ' + nivel.nombre + '</span>' +
        '</div>' +
        '<div class="tarjeta-der">' +
        '<div class="puntos-grandes">' + pts.toLocaleString() + '</div>' +
        '<div class="puntos-label">puntos disponibles</div>' +
        '</div>' +
        '</div>';

 
    // ── Cómo ganar puntos ──
    html += '<div class="seccion-titulo"> ¿Cómo ganar puntos?</div>' +
        '<div style="background:#fff;border-radius:12px;padding:18px 24px;margin-bottom:24px;box-shadow:0 2px 10px rgba(0,0,0,0.15);display:flex;flex-wrap:wrap;gap:16px;">' +
        '<div style="flex:1;min-width:180px;text-align:center;padding:10px;">' +
        '<div style="font-size:2em">🛒</div>' +
        '<strong>Bs. 1 = 1 punto</strong>' +
        '<p style="color:#555;font-size:0.85em;margin:4px 0 0">Por cada bolívar gastado en el catálogo obtienes 1 punto.</p>' +
        '</div>' +
        '<div style="flex:1;min-width:180px;text-align:center;padding:10px;">' +
        '<div style="font-size:2em">🥈</div>' +
        '<strong>Nivel Plata: 500 pts</strong>' +
        '<p style="color:#555;font-size:0.85em;margin:4px 0 0">Accede a promociones exclusivas de plata.</p>' +
        '</div>' +
        '<div style="flex:1;min-width:180px;text-align:center;padding:10px;">' +
        '<div style="font-size:2em">🥇</div>' +
        '<strong>Nivel Oro: 1,500 pts</strong>' +
        '<p style="color:#555;font-size:0.85em;margin:4px 0 0">Descuentos más grandes y beneficios VIP.</p>' +
        '</div>' +
        '<div style="flex:1;min-width:180px;text-align:center;padding:10px;">' +
        '<div style="font-size:2em">💎</div>' +
        '<strong>Nivel Platino: 3,000 pts</strong>' +
        '<p style="color:#555;font-size:0.85em;margin:4px 0 0">El nivel más alto con el 25% de descuento máximo.</p>' +
        '</div>' +
        '</div>';

    // Promociones canjeables
    html += '<div class="seccion-titulo"> Canjear Puntos por Promociones</div>' +
        '<div class="promo-grid">';

    PROMOCIONES.forEach(function(promo) {
        const puedeCanjear = pts >= promo.puntosRequeridos;
        html += '<div class="promo-card">' +
            '<img src="' + promo.imagen + '" alt="' + promo.nombre + '" onerror="this.src=\'https://via.placeholder.com/300x130?text=Promo\'">' +
            '<div class="promo-info">' +
            '<h4>' + promo.nombre + '</h4>' +
            '<p>' + promo.descripcion + '</p>' +
            '<div class="promo-costo">' +
            '<span class="puntos-requeridos">⭐ ' + promo.puntosRequeridos + ' puntos</span>' +
            '<button class="btn-canjear" ' + (puedeCanjear ? '' : 'disabled') +
            ' onclick="abrirModalCanjear(\'' + promo.id + '\')">' +
            (puedeCanjear ? 'Canjear' : 'Sin puntos') +
            '</button>' +
            '</div>' +
            '</div>' +
            '</div>';
    });

    html += '</div>';

    // Historial de movimientos
    html += '<div class="seccion-titulo">📋 Historial de Puntos</div>' +
        '<div class="historial-puntos">';

    if (histPuntos.length === 0) {
        html += '<p style="text-align:center;color:#777;padding:20px">No hay movimientos de puntos aún. ¡Realiza tu primera compra!</p>';
    } else {
        html += '<table><thead><tr>' +
            '<th>Fecha</th><th>Descripción</th><th>Puntos</th>' +
            '</tr></thead><tbody>';
        histPuntos.forEach(function(mov) {
            const fecha = new Date(mov.fecha).toLocaleString('es-VE');
            const cls = mov.tipo === 'ganado' ? 'puntos-ganados' : 'puntos-canjeados';
            const signo = mov.tipo === 'ganado' ? '+' : '-';
            html += '<tr>' +
                '<td>' + fecha + '</td>' +
                '<td>' + mov.descripcion + '</td>' +
                '<td class="' + cls + '">' + signo + mov.puntos + ' pts</td>' +
                '</tr>';
        });
        html += '</tbody></table>';
    }

    html += '</div>';

    app.innerHTML = html;
}

// Modal de canje
function abrirModalCanjear(promoId) {
    const promo = PROMOCIONES.find(p => p.id === promoId);
    if (!promo) return;
    const usuario = getUsuario();
    if (!usuario) return;

    const modal = document.createElement('div');
    modal.className = 'modal-bg';
    modal.id = 'modalCanje';
    modal.innerHTML = '<div class="modal-box">' +
        '<div class="icono">🎁</div>' +
        '<h3>' + promo.nombre + '</h3>' +
        '<p>¿Deseas canjear <strong>' + promo.puntosRequeridos + ' puntos</strong> por esta promoción?<br>' +
        '<em>' + promo.descuento + '</em></p>' +
        '<div class="modal-btns">' +
        '<button class="btn-confirmar" onclick="confirmarCanje(\'' + promoId + '\')">✔ Confirmar</button>' +
        '<button class="btn-cancelar" onclick="cerrarModal()">✖ Cancelar</button>' +
        '</div>' +
        '</div>';
    document.body.appendChild(modal);
}

function cerrarModal() {
    const m = document.getElementById('modalCanje');
    if (m) m.remove();
}

function confirmarCanje(promoId) {
    const promo = PROMOCIONES.find(p => p.id === promoId);
    const usuario = getUsuario();
    if (!promo || !usuario) return;

    const pts = getPuntos(usuario.email);
    if (pts < promo.puntosRequeridos) {
        cerrarModal();
        return;
    }

    // Descontar puntos
    setPuntos(usuario.email, pts - promo.puntosRequeridos);
    // Registrar movimiento
    agregarMovimiento(usuario.email, {
        fecha: new Date().toISOString(),
        descripcion: 'Canje: ' + promo.nombre,
        puntos: promo.puntosRequeridos,
        tipo: 'canjeado'
    });

    // Generar cupón
    const cupon = generarCupon(promoId); 
    // Guardar cupón en localStorage
    const keyC = 'cupones_' + usuario.email; 
    const cupones = JSON.parse(localStorage.getItem(keyC) || '[]'); //
    cupones.push({
        codigo: cupon,
        promo: promo.nombre,
        descuento: promo.descuento,
        fecha: new Date().toISOString(),
        usado: false
    });
    localStorage.setItem(keyC, JSON.stringify(cupones));

    // Mostrar resultado
    const m = document.getElementById('modalCanje');
    if (m) {
        m.querySelector('.modal-box').innerHTML =
            '<div class="icono">✅</div>' +
            '<h3>¡Canje Exitoso!</h3>' +
            '<p>Has canjeado <strong>' + promo.puntosRequeridos + ' puntos</strong> por:<br><strong>' + promo.nombre + '</strong></p>' +
            '<div class="cupon-box">' +
            '<p>Tu código de descuento:</p>' +
            '<div class="cupon-codigo">' + cupon + '</div>' +
            '<p style="font-size:0.8em;color:#777">Guarda este código y preséntalo al momento de pagar.<br>Descuento: ' + promo.descuento + '</p>' +
            '</div>' +
            '<br>' +
            '<div class="modal-btns">' +
            '<button class="btn-confirmar" onclick="cerrarModalYActualizar()">Cerrar</button>' +
            '</div>';
    }
}

function cerrarModalYActualizar() {
    cerrarModal();
    render();
}

render();