function obtenerUsuarios() {
    return JSON.parse(localStorage.getItem('usuarios') || '[]');
}

function guardarUsuarios(usuarios) {
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

// Crear usuario administrador por defecto si no existe
function inicializarAdmin() {
    const usuarios = obtenerUsuarios();
    const adminEmail = 'proyectofase63@gmail.com';
    const adminExists = usuarios.some(u => u.email === adminEmail);

    if (!adminExists) {
        usuarios.push({
            nombre: 'adminRool',
            email: adminEmail,
            password: 'cafetinAdmin',
            esAdmin: true
        });
        guardarUsuarios(usuarios);
    }
}

// Inicializar admin al cargar la página
inicializarAdmin();

document.getElementById('formRegistro').addEventListener('submit', function(e) {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const pwd = document.getElementById('password').value;

    if (!nombre || !email || !pwd) { alert('Complete todos los campos.'); return; }

    const usuarios = obtenerUsuarios();
    if (usuarios.some(u => u.email === email)) {
        alert('Ya existe un usuario con ese correo.');
        return;
    }

    // Verificar si es el usuario administrador
    const esAdmin = (email === 'proyectofase63@gmail.com' && pwd === 'cafetinAdmin');

    usuarios.push({ nombre, email, password: pwd, esAdmin: esAdmin });
    guardarUsuarios(usuarios);

    alert('Registro exitoso. Redirigiendo a login...');
    window.location.href = 'login.html';
});