function obtenerUsuarios() {
    return JSON.parse(localStorage.getItem('usuarios') || '[]');
}

function inicializarUsuarios() {
    var usuarios = obtenerUsuarios();

    // Admin
    var adminEmail = 'admin@gmail.com';
    if (!usuarios.some(function(u) {
            return u.email === adminEmail;
        })) {
        usuarios.push({
            nombre: 'adminRoot',
            email: adminEmail,
            password: 'cafetinAdmin',
            esAdmin: true
        });
    }

    // Caja
    var cajaEmail = 'caja@gemail.com';
    if (!usuarios.some(function(u) {
            return u.email === cajaEmail;
        })) {
        usuarios.push({ 
            nombre: 'Caja_01',
            email: cajaEmail,
            password: 'caja123',
            esCaja: true
        });
    }

    // CLiente
    var clienteEmail = 'cliente@gmail.com';
    if (!usuarios.some(function(u) {
            return u.email === clienteEmail;
        })) {
        usuarios.push({
            nombre: 'ClienteUCV',
            email: clienteEmail,
            password: 'Cental_123',
            esCliente: true
        });
    }


    localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

inicializarUsuarios();

document.getElementById('formLogin').addEventListener('submit', function(e) {
    e.preventDefault();
    var email = document.getElementById('email').value.trim().toLowerCase();
    var pwd = document.getElementById('password').value;
    var usuarios = obtenerUsuarios();
    var usuario = usuarios.find(function(u) {
        return u.email === email && u.password === pwd;
    });
    if (usuario) {
        sessionStorage.setItem('usuarioActual', JSON.stringify(usuario));

        if (usuario.esCaja === true) { 
            window.location.href = 'caja.html';
        } else if (usuario.esAdmin === true || email === 'admin@gmail.com') { 
            window.location.href = 'administrador.html';
        } else {
            window.location.href = 'catalogo.html';
        }

        
    } else {
        alert('Correo o contraseña inválidos');
    }
});