// ==================== CONFIGURACIÓN DE SUPABASE ====================
const SUPABASE_URL = 'https://rixxwwcpkpkpcaxfgxzoj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6Rjx27mkUBR4_oFTocRx7Q_oXqvWXbF';

// ==================== LOGIN CLIENTE ====================
document.getElementById('clienteLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();

    let email = document.getElementById('clienteEmail').value;
    let password = document.getElementById('clientePassword').value;

    // Simulación de login - En producción usar autenticación real
    if (email && password) {
        // Buscar cliente en la base de datos
        buscarClientePorEmail(email, password);
    } else {
        mostrarErrorLogin('Por favor completa todos los campos');
    }
});

async function buscarClientePorEmail(email, password) {
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/clientes?email=eq.${email}`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const clientes = await response.json();

        if (clientes.length > 0) {
            const cliente = clientes[0];
            // En producción, verificar contraseña hasheada
            // Por ahora, aceptamos cualquier contraseña para demo
            iniciarSesionCliente(cliente);
        } else {
            mostrarErrorLogin('Cliente no encontrado. Verifica tu email.');
        }
    } catch (error) {
        console.error('Error al buscar cliente:', error);
        mostrarErrorLogin('Error de conexión. Inténtalo de nuevo.');
    }
}

function mostrarErrorLogin(mensaje) {
    let errorDiv = document.getElementById('loginError');
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i> ${mensaje}`;
    errorDiv.classList.remove('hidden');
    setTimeout(() => { errorDiv.classList.add('hidden'); }, 5000);
}

function iniciarSesionCliente(cliente) {
    // Guardar datos del cliente en localStorage
    localStorage.setItem('clienteLogueado', 'true');
    localStorage.setItem('clienteData', JSON.stringify(cliente));

    // Mostrar panel de cliente
    document.getElementById('loginContainer').style.display = 'none';
    document.getElementById('clienteContainer').style.display = 'block';

    // Cargar datos del cliente
    document.getElementById('clienteNombre').textContent = cliente.nombre || 'Cliente';

    // Cargar dashboard
    cargarDashboardCliente();
    cargarProyectosCliente();
    cargarCotizacionesCliente();
    cargarPerfilCliente();
}

// ==================== CERRAR SESIÓN ====================
function cerrarSesionCliente() {
    localStorage.removeItem('clienteLogueado');
    localStorage.removeItem('clienteData');
    document.getElementById('clienteContainer').style.display = 'none';
    document.getElementById('loginContainer').style.display = 'flex';
    document.getElementById('clienteLoginForm').reset();
    // Redirigir al inicio público
    window.location.href = 'index.html';
}

// ==================== VERIFICAR SESIÓN AL CARGAR ====================
if (localStorage.getItem('clienteLogueado') === 'true') {
    const clienteData = JSON.parse(localStorage.getItem('clienteData'));
    if (clienteData) {
        iniciarSesionCliente(clienteData);
    }
}

// ==================== CAMBIAR TABS ====================
function cambiarTabCliente(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(`tab-${tabId}`).classList.remove('hidden');
    event.target.classList.add('active');
}

// ==================== DASHBOARD CLIENTE ====================
async function cargarDashboardCliente() {
    try {
        const clienteData = JSON.parse(localStorage.getItem('clienteData'));
        if (!clienteData) return;

        // Cargar proyectos del cliente
        const response = await fetch(`${SUPABASE_URL}/rest/v1/proyectos?clientes.nombre=eq.${clienteData.nombre}`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const proyectos = await response.json();

        // Calcular estadísticas
        const totalProyectos = proyectos.length;
        const completados = proyectos.filter(p => p.estatus === 'Finalizado').length;
        const pendientes = proyectos.filter(p => p.estatus !== 'Finalizado').length;

        document.getElementById('totalProyectosCliente').textContent = totalProyectos;
        document.getElementById('proyectosCompletados').textContent = completados;
        document.getElementById('proyectosPendientes').textContent = pendientes;

        // Próximas actividades
        const actividadesDiv = document.getElementById('proximasActividades');
        const actividadesActivas = proyectos.filter(p =>
            p.estatus === 'En instalación' ||
            p.estatus === 'Visita programada' ||
            p.estatus === 'Cotización enviada'
        );

        if (actividadesActivas.length > 0) {
            actividadesDiv.innerHTML = actividadesActivas.slice(0, 3).map(p => `
                <div class="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                        <p class="font-semibold text-gray-800">${p.tipo_servicio}</p>
                        <p class="text-sm text-gray-600">ID: ${p.proyecto_id}</p>
                    </div>
                    <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">${p.estatus}</span>
                </div>
            `).join('');
        }

    } catch (error) {
        console.error('Error cargando dashboard:', error);
    }
}

// ==================== PROYECTOS CLIENTE ====================
async function cargarProyectosCliente() {
    try {
        const clienteData = JSON.parse(localStorage.getItem('clienteData'));
        if (!clienteData) return;

        const response = await fetch(`${SUPABASE_URL}/rest/v1/proyectos?clientes.nombre=eq.${clienteData.nombre}&order=fecha_creacion.desc`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const proyectos = await response.json();

        const proyectosDiv = document.getElementById('proyectosClienteTable');

        if (proyectos.length === 0) {
            proyectosDiv.innerHTML = '<p class="text-gray-500 text-center py-8">No tienes proyectos registrados</p>';
            return;
        }

        proyectosDiv.innerHTML = proyectos.map(p => {
            let statusColor = '';
            switch(p.estatus) {
                case 'Cotización enviada': statusColor = 'bg-yellow-100 text-yellow-800'; break;
                case 'Visita programada': statusColor = 'bg-blue-100 text-blue-800'; break;
                case 'Cotización aprobada': statusColor = 'bg-green-100 text-green-800'; break;
                case 'En instalación': statusColor = 'bg-purple-100 text-purple-800'; break;
                case 'Finalizado': statusColor = 'bg-gray-100 text-gray-800'; break;
                default: statusColor = 'bg-gray-100 text-gray-800';
            }

            return `
                <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <div class="flex justify-between items-start mb-3">
                        <div>
                            <h4 class="font-semibold text-gray-800">${p.tipo_servicio}</h4>
                            <p class="text-sm text-gray-600">ID: ${p.proyecto_id}</p>
                        </div>
                        <span class="px-3 py-1 rounded-full text-sm ${statusColor}">${p.estatus}</span>
                    </div>
                    <p class="text-gray-700 text-sm mb-2">${p.descripcion || 'Sin descripción'}</p>
                    <p class="text-xs text-gray-500">Creado: ${new Date(p.fecha_creacion).toLocaleDateString()}</p>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Error cargando proyectos:', error);
        document.getElementById('proyectosClienteTable').innerHTML = '<p class="text-red-500 text-center py-8">Error al cargar proyectos</p>';
    }
}

// ==================== COTIZACIONES CLIENTE ====================
async function cargarCotizacionesCliente() {
    try {
        const clienteData = JSON.parse(localStorage.getItem('clienteData'));
        if (!clienteData) return;

        // Las cotizaciones están en la tabla proyectos con estatus de cotización
        const response = await fetch(`${SUPABASE_URL}/rest/v1/proyectos?clientes.nombre=eq.${clienteData.nombre}&or=(estatus.eq.Cotización enviada,estatus.eq.Cotización aprobada)&order=fecha_creacion.desc`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const cotizaciones = await response.json();

        const cotizacionesDiv = document.getElementById('cotizacionesClienteTable');

        if (cotizaciones.length === 0) {
            cotizacionesDiv.innerHTML = '<p class="text-gray-500 text-center py-8">No tienes cotizaciones activas</p>';
            return;
        }

        cotizacionesDiv.innerHTML = cotizaciones.map(c => `
            <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-semibold text-gray-800">Cotización ${c.proyecto_id}</h4>
                        <p class="text-sm text-gray-600">${c.tipo_servicio}</p>
                    </div>
                    <span class="px-3 py-1 rounded-full text-sm ${
                        c.estatus === 'Cotización aprobada' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }">${c.estatus}</span>
                </div>
                <p class="text-gray-700 text-sm mb-2">${c.descripcion || 'Sin descripción detallada'}</p>
                <p class="text-xs text-gray-500">Fecha: ${new Date(c.fecha_creacion).toLocaleDateString()}</p>
            </div>
        `).join('');

    } catch (error) {
        console.error('Error cargando cotizaciones:', error);
        document.getElementById('cotizacionesClienteTable').innerHTML = '<p class="text-red-500 text-center py-8">Error al cargar cotizaciones</p>';
    }
}

// ==================== PERFIL CLIENTE ====================
function cargarPerfilCliente() {
    const clienteData = JSON.parse(localStorage.getItem('clienteData'));
    if (!clienteData) return;

    document.getElementById('perfilNombre').value = clienteData.nombre || '';
    document.getElementById('perfilEmail').value = clienteData.email || '';
    document.getElementById('perfilTelefono').value = clienteData.telefono || '';
    document.getElementById('perfilDireccion').value = clienteData.direccion || '';
}

// ==================== GUARDAR PERFIL ====================
document.getElementById('perfilForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const clienteData = JSON.parse(localStorage.getItem('clienteData'));
    if (!clienteData) return;

    const datosActualizados = {
        nombre: document.getElementById('perfilNombre').value,
        email: document.getElementById('perfilEmail').value,
        telefono: document.getElementById('perfilTelefono').value,
        direccion: document.getElementById('perfilDireccion').value,
        fecha_actualizacion: new Date().toISOString()
    };

    try {
        await fetch(`${SUPABASE_URL}/rest/v1/clientes?id=eq.${clienteData.id}`, {
            method: 'PATCH',
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosActualizados)
        });

        // Actualizar localStorage
        const nuevosDatos = { ...clienteData, ...datosActualizados };
        localStorage.setItem('clienteData', JSON.stringify(nuevosDatos));

        alert('✅ Perfil actualizado correctamente');
        document.getElementById('clienteNombre').textContent = nuevosDatos.nombre;

    } catch (error) {
        console.error('Error actualizando perfil:', error);
        alert('❌ Error al actualizar el perfil');
    }
});

console.log('Panel de cliente cargado correctamente');