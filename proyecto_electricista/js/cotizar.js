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

// ==================== FUNCIÓN PARA ENVIAR COTIZACIÓN ====================
function enviarCotizacion(event) {
    event.preventDefault();
    
    // Obtener valores
    let nombre = document.getElementById('nombre').value;
    let telefono = document.getElementById('telefono').value;
    let email = document.getElementById('email').value;
    let direccion = document.getElementById('direccion').value;
    let tipoCliente = document.getElementById('tipoCliente').value;
    let tipoServicio = document.getElementById('tipoServicio').value;
    let descripcion = document.getElementById('descripcion').value;
    
    // Validar campos obligatorios
    if (!nombre || !telefono || !email || !direccion || !tipoCliente || !tipoServicio || !descripcion) {
        alert('❌ Por favor completa todos los campos obligatorios (*)');
        return false;
    }
    
    // Generar ID de proyecto
    let fecha = new Date();
    let idProyecto = 'ELEC-' + fecha.getFullYear() + 
                    (fecha.getMonth() + 1).toString().padStart(2, '0') + 
                    fecha.getDate().toString().padStart(2, '0') + '-' + 
                    fecha.getTime().toString().slice(-6);
    
    // Crear objeto con los datos
    let solicitud = {
        id: idProyecto,
        fecha: fecha.toLocaleString(),
        nombre: nombre,
        telefono: telefono,
        email: email,
        direccion: direccion,
        tipoCliente: tipoCliente,
        tipoServicio: tipoServicio,
        descripcion: descripcion,
        estatus: 'Cotización enviada'
    };
    
    // Guardar en localStorage
    let solicitudes = [];
    if (localStorage.getItem('solicitudes')) {
        solicitudes = JSON.parse(localStorage.getItem('solicitudes'));
    }
    solicitudes.push(solicitud);
    localStorage.setItem('solicitudes', JSON.stringify(solicitudes));
    
    // Mostrar mensaje de éxito
    let mensajeDiv = document.getElementById('mensajeExito');
    mensajeDiv.innerHTML = `
        <i class="fas fa-check-circle mr-2"></i> 
        ¡Solicitud enviada con éxito!<br>
        Tu número de proyecto es: <strong>${idProyecto}</strong><br>
        Te contactaremos en menos de 24 horas.
    `;
    mensajeDiv.classList.remove('hidden');
    
    // Limpiar formulario
    document.getElementById('cotizacionForm').reset();
    
    // Ocultar mensaje después de 5 segundos
    setTimeout(function() {
        mensajeDiv.classList.add('hidden');
    }, 5000);
    
    // Hacer scroll hacia arriba
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    return false;
}

console.log('Página de cotización cargada correctamente');

