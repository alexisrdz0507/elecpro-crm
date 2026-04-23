// ==================== MENÚ MÓVIL ====================
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

if (menuBtn) {
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
}

// Cerrar menú al hacer clic en un enlace
const mobileLinks = document.querySelectorAll('#mobileMenu a');
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (mobileMenu) {
            mobileMenu.classList.add('hidden');
        }
    });
});

// ==================== FUNCIÓN PARA ENVIAR MENSAJE DE CONTACTO ====================
function enviarMensaje(event) {
    event.preventDefault();
    
    // Obtener valores
    let nombre = document.getElementById('nombre').value;
    let email = document.getElementById('email').value;
    let telefono = document.getElementById('telefono').value;
    let asunto = document.getElementById('asunto').value;
    let mensaje = document.getElementById('mensaje').value;
    
    // Validar campos obligatorios
    if (!nombre || !email || !asunto || !mensaje) {
        alert('❌ Por favor completa todos los campos obligatorios (*)');
        return false;
    }
    
    // Validar email
    let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('❌ Por favor ingresa un correo electrónico válido');
        return false;
    }
    
    // Crear objeto con los datos
    let mensajeContacto = {
        id: 'MSG-' + Date.now(),
        fecha: new Date().toLocaleString(),
        nombre: nombre,
        email: email,
        telefono: telefono,
        asunto: asunto,
        mensaje: mensaje,
        leido: false
    };
    
    // Guardar en localStorage
    let mensajes = [];
    if (localStorage.getItem('mensajesContacto')) {
        mensajes = JSON.parse(localStorage.getItem('mensajesContacto'));
    }
    mensajes.push(mensajeContacto);
    localStorage.setItem('mensajesContacto', JSON.stringify(mensajes));
    
    // Mostrar mensaje de éxito
    let mensajeDiv = document.getElementById('mensajeExito');
    mensajeDiv.innerHTML = `
        <i class="fas fa-check-circle mr-2"></i> 
        ¡Mensaje enviado con éxito!<br>
        Te contactaremos en menos de 24 horas.
    `;
    mensajeDiv.classList.remove('hidden');
    
    // Limpiar formulario
    document.getElementById('contactoForm').reset();
    
    // Ocultar mensaje después de 5 segundos
    setTimeout(function() {
        mensajeDiv.classList.add('hidden');
    }, 5000);
    
    return false;
}

console.log('Página de contacto cargada correctamente');