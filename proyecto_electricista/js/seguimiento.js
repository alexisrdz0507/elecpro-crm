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

// ==================== FUNCIÓN PARA BUSCAR PROYECTO ====================
function buscarProyecto(event) {
    event.preventDefault();
    
    let idProyecto = document.getElementById('idProyecto').value.trim();
    let resultadoDiv = document.getElementById('resultado');
    let errorDiv = document.getElementById('errorMensaje');
    
    // Limpiar resultados anteriores
    resultadoDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');
    
    if (!idProyecto) {
        errorDiv.innerHTML = '<i class="fas fa-exclamation-circle mr-2"></i> Por favor ingresa un número de proyecto';
        errorDiv.classList.remove('hidden');
        return false;
    }
    
    // Buscar en localStorage
    let solicitudes = [];
    if (localStorage.getItem('solicitudes')) {
        solicitudes = JSON.parse(localStorage.getItem('solicitudes'));
    }
    
    let proyecto = solicitudes.find(s => s.id === idProyecto);
    
    if (!proyecto) {
        errorDiv.innerHTML = '<i class="fas fa-search mr-2"></i> No se encontró ningún proyecto con el ID: ' + idProyecto;
        errorDiv.classList.remove('hidden');
        return false;
    }
    
    // Mostrar resultado
    mostrarResultado(proyecto);
    return false;
}

// ==================== FUNCIÓN PARA MOSTRAR RESULTADO ====================
function mostrarResultado(proyecto) {
    let resultadoDiv = document.getElementById('resultado');
    
    // Mapeo de tipos de cliente
    const tipoClienteMap = {
        'hogar': '🏠 Hogar / Casa particular',
        'residencia': '🏘️ Residencia / Fraccionamiento',
        'empresa': '🏢 Empresa / Local comercial'
    };
    
    // Mapeo de tipos de servicio
    const tipoServicioMap = {
        'nueva': 'Instalación eléctrica nueva',
        'ampliacion': 'Ampliación / Refuerzo',
        'mantenimiento': 'Mantenimiento / Reparación',
        'iluminacion': 'Iluminación LED / Interior',
        'industrial': 'Instalación industrial / Comercial'
    };
    
    // Obtener clase de estatus
    let estatusClass = '';
    let estatusTexto = '';
    
    switch(proyecto.estatus) {
        case 'Cotización enviada':
            estatusClass = 'estatus-cotizacion';
            estatusTexto = '📝 Cotización enviada';
            break;
        case 'Visita programada':
            estatusClass = 'estatus-pendiente';
            estatusTexto = '🔍 Visita programada';
            break;
        case 'Cotización aprobada':
            estatusClass = 'estatus-planeacion';
            estatusTexto = '✅ Cotización aprobada';
            break;
        case 'En instalación':
            estatusClass = 'estatus-instalacion';
            estatusTexto = '⚡ En instalación';
            break;
        case 'Finalizado':
            estatusClass = 'estatus-finalizado';
            estatusTexto = '🎉 Finalizado';
            break;
        case 'Garantía activa':
            estatusClass = 'estatus-garantia';
            estatusTexto = '🛡️ Garantía activa';
            break;
        default:
            estatusClass = 'estatus-cotizacion';
            estatusTexto = proyecto.estatus;
    }
    
    // Timeline de seguimiento
    let timelineHtml = `
        <div class="timeline">
            <div class="timeline-item ${proyecto.estatus !== 'Cotización enviada' ? 'completed' : 'active'}">
                <div class="font-semibold">Solicitud recibida</div>
                <div class="text-sm text-gray-500">${proyecto.fecha || 'Fecha no disponible'}</div>
            </div>
            <div class="timeline-item ${proyecto.estatus === 'Visita programada' || proyecto.estatus === 'Cotización aprobada' || proyecto.estatus === 'En instalación' || proyecto.estatus === 'Finalizado' || proyecto.estatus === 'Garantía activa' ? 'completed' : (proyecto.estatus === 'Cotización enviada' ? '' : 'active')}">
                <div class="font-semibold">Visita técnica</div>
                <div class="text-sm text-gray-500">Agendada en las próximas 24-48h</div>
            </div>
            <div class="timeline-item ${proyecto.estatus === 'Cotización aprobada' || proyecto.estatus === 'En instalación' || proyecto.estatus === 'Finalizado' || proyecto.estatus === 'Garantía activa' ? 'completed' : (proyecto.estatus === 'Visita programada' ? 'active' : '')}">
                <div class="font-semibold">Cotización</div>
                <div class="text-sm text-gray-500">Presupuesto personalizado</div>
            </div>
            <div class="timeline-item ${proyecto.estatus === 'En instalación' || proyecto.estatus === 'Finalizado' || proyecto.estatus === 'Garantía activa' ? 'completed' : (proyecto.estatus === 'Cotización aprobada' ? 'active' : '')}">
                <div class="font-semibold">Instalación</div>
                <div class="text-sm text-gray-500">Ejecución del proyecto</div>
            </div>
            <div class="timeline-item ${proyecto.estatus === 'Finalizado' || proyecto.estatus === 'Garantía activa' ? 'completed' : (proyecto.estatus === 'En instalación' ? 'active' : '')}">
                <div class="font-semibold">Entrega y Garantía</div>
                <div class="text-sm text-gray-500">Documentación y garantía por escrito</div>
            </div>
        </div>
    `;
    
    resultadoDiv.innerHTML = `
        <div class="bg-white rounded-xl shadow-lg overflow-hidden">
            <!-- Header con estatus -->
            <div class="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4">
                <div class="flex justify-between items-center flex-wrap gap-2">
                    <h3 class="text-white font-bold text-xl">${proyecto.id}</h3>
                    <span class="${estatusClass} px-3 py-1 rounded-full text-sm font-semibold">${estatusTexto}</span>
                </div>
            </div>
            
            <!-- Información del cliente -->
            <div class="p-6 border-b">
                <h4 class="font-bold text-gray-800 mb-3 flex items-center">
                    <i class="fas fa-user-circle text-blue-600 mr-2"></i>
                    Información del cliente
                </h4>
                <div class="grid md:grid-cols-2 gap-3 text-sm">
                    <p><span class="font-semibold">Nombre:</span> ${proyecto.nombre || 'No especificado'}</p>
                    <p><span class="font-semibold">Teléfono:</span> ${proyecto.telefono || 'No especificado'}</p>
                    <p><span class="font-semibold">Email:</span> ${proyecto.email || 'No especificado'}</p>
                    <p><span class="font-semibold">Tipo de cliente:</span> ${tipoClienteMap[proyecto.tipoCliente] || proyecto.tipoCliente || 'No especificado'}</p>
                    <p class="md:col-span-2"><span class="font-semibold">Dirección:</span> ${proyecto.direccion || 'No especificada'}</p>
                </div>
            </div>
            
            <!-- Información del servicio -->
            <div class="p-6 border-b">
                <h4 class="font-bold text-gray-800 mb-3 flex items-center">
                    <i class="fas fa-bolt text-yellow-500 mr-2"></i>
                    Detalles del servicio
                </h4>
                <div class="grid md:grid-cols-2 gap-3 text-sm mb-3">
                    <p><span class="font-semibold">Tipo de servicio:</span> ${tipoServicioMap[proyecto.tipoServicio] || proyecto.tipoServicio || 'No especificado'}</p>
                    <p><span class="font-semibold">Fecha de solicitud:</span> ${proyecto.fecha || 'No especificada'}</p>
                </div>
                <p class="text-sm"><span class="font-semibold">Descripción:</span></p>
                <p class="text-sm text-gray-600 mt-1 p-3 bg-gray-50 rounded-lg">${proyecto.descripcion || 'No especificada'}</p>
            </div>
            
            <!-- Timeline de seguimiento -->
            <div class="p-6">
                <h4 class="font-bold text-gray-800 mb-4 flex items-center">
                    <i class="fas fa-chart-line text-green-500 mr-2"></i>
                    Progreso del proyecto
                </h4>
                ${timelineHtml}
            </div>
        </div>
    `;
    
    resultadoDiv.classList.remove('hidden');
    resultadoDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

console.log('Página de seguimiento cargada correctamente');