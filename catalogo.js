// Productos por defecto
const productosDefault = [{
    nombre: 'Pizza Margherita',
    descripcion: 'Una pizza clasica con salsa de tomate, mozzarella y albahaca fresca.',
    precio: 120.00,
    imagen: '/imagenes/pizza-margarita.jpg'
}, {
    nombre: 'Hamburguesa Clasica',
    descripcion: 'Una hamburguesa clasica con carne molida, lechuga, tomate y queso cheddar.',
    precio: 85.00,
    imagen: '/imagenes/hamburguesa clasica.webp'
}, {
    nombre: 'Ensalada Cesar',
    descripcion: 'Una ensalada clasica con lechuga romana, crutones, queso parmesano y aderezo Cesar.',
    precio: 90.00,
    imagen: '/imagenes/ensalada cesar.jpg'
}, {
    nombre: 'Pasta Alfredo',
    descripcion: 'Pasta cremosa con salsa Alfredo y pollo a la parrilla.',
    precio: 99.00,
    imagen: '/imagenes/pasta alfredo.avif'
}, {
    nombre: 'Empanadas',
    descripcion: 'Empanadas de carne con salsa de ajo y queso.',
    precio: 75.00,
    imagen: '/imagenes/empanadas.webp'
}, {
    nombre: 'Ensalada de frutas',
    descripcion: 'Mezcla de frutas frescas con aderezo natural.',
    precio: 130.00,
    imagen: '/imagenes/ensalada de frutas.jpg'
}, {
    nombre: 'Cachitos',
    descripcion: 'Cachitos crujientes con jamon y queso derretido.',
    precio: 110.00,
    imagen: '/imagenes/cachitos.webp'
}, {
    nombre: 'Refrescos',
    descripcion: 'Refresco burbujeante con sabores distintos.',
    precio: 95.00,
    imagen: '/imagenes/refrescos.jpg'
}, {
    nombre: 'Agua Mineral',
    descripcion: 'Agua mineral natural.',
    precio: 70.00,
    imagen: '/imagenes/agua minera.webp'
}, {
    nombre: 'Batidos',
    descripcion: 'Batidos de frutas frescas y helado.',
    precio: 105.00,
    imagen: '/imagenes/batidos.jpg'
}, {
    nombre: 'Tequenos',
    descripcion: 'Tequenos crujientes con queso derretido.',
    precio: 90.00,
    imagen: '/imagenes/tequeños.webp'
}, {
    nombre: 'Helado',
    descripcion: 'Helado de frutas frescas y crema.',
    precio: 115.00,
    imagen: '/imagenes/helados.jpg'
}, {
    nombre: 'Cafe',
    descripcion: 'Cafe recien hecho con granos seleccionados.',
    precio: 125.00,
    imagen: '/imagenes/cafe.jpg'
}, {
    nombre: 'Rollos primavera',
    descripcion: 'Rollitos primavera llenos de vegetales y legumbres',
    precio: 140.00,
    imagen: '/imagenes/rollos primavera.jpg'
}, {
    nombre: 'Hamburguesa vegana',
    descripcion: 'Hamburguesa vegana de lentejas con lechuga, tomate y cebolla.',
    precio: 100.00,
    imagen: '/imagenes/hamburguesa vegana.jpg'
}];

// Inicializar productos en localStorage si no existen
function inicializarProductos() {
    const productosGuardados = localStorage.getItem('productos');
    if (!productosGuardados) {
        localStorage.setItem('productos', JSON.stringify(productosDefault));
    }
}

// Obtener productos desde localStorage
function obtenerProductos() {
    const json = localStorage.getItem('productos');
    return json ? JSON.parse(json) : productosDefault;
}

// Renderizar productos en el catálogo
function renderizarCatalogo() {
    const productos = obtenerProductos();
    const catalogo = document.getElementById('catalogo-productos');

    if (!catalogo) return;
    console.log("productos=", productos);
    console.log("productosDefault=", productosDefault);
    catalogo.innerHTML = productos.map((producto, index) => {
        return '<div class="producto" data-index="' + index + '">' +
            '<img src="' + producto.imagen + '" alt="' + producto.nombre + '" onerror="this.src=\'https://via.placeholder.com/220x140?text=Producto\'">' +
            '<h2>' + producto.nombre + '</h2>' +
            '<p>' + producto.descripcion + '</p>' +
            '<div class="precio">Bs. ' + producto.precio.toFixed(2) + '</div>' +
            '<button onclick="mostrarModal(' + index + ')">Agregar al carrito</button>' +
            '</div>';
    }).join('');
}

function mostrarModal(productoIdx) {
    const productos = obtenerProductos();
    const producto = productos[productoIdx];
    const nombre = producto.nombre;
    const precioText = 'Bs. ' + producto.precio.toFixed(2);
    const precio = producto.precio;

    const modal = document.createElement('div');
    Object.assign(modal.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: '9999'
    });

    const modalContent = document.createElement('div');
    Object.assign(modalContent.style, {
        background: '#fff',
        padding: '24px',
        borderRadius: '8px',
        textAlign: 'center'
    });
    modalContent.innerHTML = '<h2>' + nombre + '</h2>' +
        '<p>Precio: ' + precioText + '</p>' +
        '<label>Cantidad: <input id="cantidadInput" type="number" min="1" value="1" style="width:60px"></label>' +
        '<br><br>' +
        '<button id="confirmarAgregar">Agregar</button>' +
        '<button id="cancelarAgregar" style="margin-left:10px;background:#f44336;color:#fff;">Cancelar</button>';

    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    modalContent.querySelector('#confirmarAgregar').onclick = function() {
        const cantidad = parseInt(modalContent.querySelector('#cantidadInput').value, 10) || 1;
        const params = new URLSearchParams();
        params.set('producto', nombre);
        params.set('precio', precio);
        params.set('precioText', precioText);
        params.set('cantidad', cantidad);
        document.body.removeChild(modal);
        window.location.href = 'carrito.html?' + params.toString();
    };
    modalContent.querySelector('#cancelarAgregar').onclick = function() {
        document.body.removeChild(modal);
    };
}

// Función para actualizar el contador del carrito
function actualizarContadorCarrito() {
    const json = sessionStorage.getItem('carrito');
    const carrito = json ? JSON.parse(json) : [];
    const totalItems = carrito.reduce(function(sum, item) {
        return sum + item.cantidad;
    }, 0);
    const btnCarrito = document.querySelector('.menu-botones .carrito');
    if (btnCarrito) {
        btnCarrito.textContent = ' Carrito' + (totalItems > 0 ? ' (' + totalItems + ')' : '');
    }
}

// Inicializar
inicializarProductos();
renderizarCatalogo();
actualizarContadorCarrito();