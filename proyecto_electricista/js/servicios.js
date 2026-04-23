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

// ==================== FILTRO DE SERVICIOS (opcional) ====================
// Esta función puede usarse si quieres agregar filtros por categoría
function filtrarServicios(categoria) {
    const servicios = document.querySelectorAll('.servicio-card');
    servicios.forEach(servicio => {
        const categoriaServicio = servicio.getAttribute('data-categoria');
        if (categoria === 'todos' || categoriaServicio === categoria) {
            servicio.style.display = 'block';
        } else {
            servicio.style.display = 'none';
        }
    });
    
    // Actualizar botón activo
    const botones = document.querySelectorAll('.filtro-btn');
    botones.forEach(btn => {
        if (btn.getAttribute('data-filtro') === categoria) {
            btn.classList.add('bg-blue-600', 'text-white');
            btn.classList.remove('bg-gray-200', 'text-gray-700');
        } else {
            btn.classList.remove('bg-blue-600', 'text-white');
            btn.classList.add('bg-gray-200', 'text-gray-700');
        }
    });
}

console.log('Página de servicios cargada correctamente');