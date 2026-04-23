// ==================== CONFIGURACIÓN DE SUPABASE ====================
const SUPABASE_URL = 'https://rixxwwcpkpkpcaxfgxzoj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6Rjx27mkUBR4_oFTocRx7Q_oXqvWXbF';

// ==================== LOGIN ====================
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    let username = document.getElementById('username').value;
    let password = document.getElementById('password').value;
    
    if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('adminLoggedIn', 'true');
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('adminContainer').style.display = 'block';
        cargarDashboard();
        cargarClientes();
        cargarProyectos();
        cargarMensajes();
        cargarMateriales();
    } else {
        let errorDiv = document.getElementById('loginError');
        errorDiv.innerHTML = '<i class="fas fa-exclamation-circle mr-2"></i> Usuario o contraseña incorrectos';
        errorDiv.classList.remove('hidden');
        setTimeout(() => { errorDiv.classList.add('hidden'); }, 3000);
    }
});

function cerrarSesion() {
    localStorage.removeItem('adminLoggedIn');
    document.getElementById('adminContainer').style.display = 'none';
    document.getElementById('loginContainer').style.display = 'flex';
    document.getElementById('loginForm').reset();
    // Redirigir al inicio público
    window.location.href = 'index.html';
}

// Verificar sesión al cargar
if (localStorage.getItem('adminLoggedIn') === 'true') {
    document.getElementById('loginContainer').style.display = 'none';
    document.getElementById('adminContainer').style.display = 'block';
    cargarDashboard();
    cargarClientes();
    cargarProyectos();
    cargarMensajes();
    cargarMateriales();
}

// ==================== PESTAÑAS ====================
function cambiarTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.classList.add('bg-gray-200', 'text-gray-700');
    });
    document.getElementById(`tab-${tabId}`).classList.add('active');
    let activeBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
    activeBtn.classList.add('active');
    activeBtn.classList.remove('bg-gray-200', 'text-gray-700');
}

// ==================== DASHBOARD ====================
async function cargarDashboard() {
    try {
        const [clientesRes, proyectosRes, mensajesRes] = await Promise.all([
            fetch(`${SUPABASE_URL}/rest/v1/clientes`, { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } }),
            fetch(`${SUPABASE_URL}/rest/v1/proyectos`, { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } }),
            fetch(`${SUPABASE_URL}/rest/v1/mensajes_contacto?leido=eq.false`, { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } })
        ]);
        const clientes = await clientesRes.json();
        const proyectos = await proyectosRes.json();
        const mensajes = await mensajesRes.json();
        const activos = proyectos.filter(p => p.estatus === 'En instalación' || p.estatus === 'Cotización enviada' || p.estatus === 'Visita programada').length;
        document.getElementById('totalClientes').innerText = clientes.length;
        document.getElementById('totalProyectos').innerText = proyectos.length;
        document.getElementById('mensajesNoLeidos').innerText = mensajes.length;
        document.getElementById('proyectosActivos').innerText = activos;
    } catch (error) { console.error(error); }
}

// ==================== CLIENTES ====================
async function cargarClientes() {
    let tbody = document.getElementById('clientesTable');
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/clientes?order=created_at.desc`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const clientes = await response.json();
        if (clientes.length === 0) { tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">No hay clientes registrados</td></tr>'; return; }
        tbody.innerHTML = clientes.map(c => `<tr><td class="font-medium">${c.nombre || '-'}</td><td>${c.telefono || '-'}</td><td>${c.email || '-'}</td><td>${c.tipo_cliente === 'hogar' ? '🏠 Hogar' : c.tipo_cliente === 'residencia' ? '🏘️ Residencia' : '🏢 Empresa'}</td><td>${new Date(c.created_at).toLocaleDateString()}</td></tr>`).join('');
    } catch (error) { tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-red-500">Error al cargar</td></tr>'; }
}

// ==================== PROYECTOS ====================
async function cargarProyectos() {
    let tbody = document.getElementById('proyectosTable');
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/proyectos?select=*,clientes(nombre)&order=fecha_creacion.desc`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const proyectos = await response.json();
        if (proyectos.length === 0) { tbody.innerHTML = '<td><td colspan="6" class="text-center py-8 text-gray-500">No hay proyectos registrados</td></tr>'; return; }
        tbody.innerHTML = proyectos.map(p => {
            let statusClass = '';
            switch(p.estatus) {
                case 'Cotización enviada': statusClass = 'status-cotizacion'; break;
                case 'Visita programada': statusClass = 'status-pendiente'; break;
                case 'Cotización aprobada': statusClass = 'status-planeacion'; break;
                case 'En instalación': statusClass = 'status-instalacion'; break;
                case 'Finalizado': statusClass = 'status-finalizado'; break;
                case 'Garantía activa': statusClass = 'status-garantia'; break;
                default: statusClass = 'status-cotizacion';
            }
            return `<tr>
                <td class="font-mono text-sm">${p.proyecto_id}</td>
                <td>${p.clientes?.nombre || 'Sin cliente'}</td>
                <td>${p.tipo_servicio === 'nueva' ? '⚡ Instalación nueva' : p.tipo_servicio === 'ampliacion' ? '📈 Ampliación' : p.tipo_servicio === 'mantenimiento' ? '🔧 Mantenimiento' : p.tipo_servicio === 'iluminacion' ? '💡 Iluminación' : '🏭 Industrial'}</td>
                <td><select class="status-select" onchange="actualizarEstatus('${p.id}', this.value)"><option value="Cotización enviada" ${p.estatus === 'Cotización enviada' ? 'selected' : ''}>📝 Cotización enviada</option><option value="Visita programada" ${p.estatus === 'Visita programada' ? 'selected' : ''}>🔍 Visita programada</option><option value="Cotización aprobada" ${p.estatus === 'Cotización aprobada' ? 'selected' : ''}>✅ Cotización aprobada</option><option value="En instalación" ${p.estatus === 'En instalación' ? 'selected' : ''}>⚡ En instalación</option><option value="Finalizado" ${p.estatus === 'Finalizado' ? 'selected' : ''}>🎉 Finalizado</option><option value="Garantía activa" ${p.estatus === 'Garantía activa' ? 'selected' : ''}>🛡️ Garantía activa</option></select></td>
                <td>${new Date(p.fecha_creacion).toLocaleDateString()}</td>
                <td><button onclick="verDetalleProyecto('${p.id}')" class="btn-edit mr-1">Ver</button><button onclick="eliminarProyecto('${p.id}')" class="btn-delete">Eliminar</button></td>
            </tr>`;
        }).join('');
    } catch (error) { tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-red-500">Error al cargar</td></tr>'; }
}

async function actualizarEstatus(id, nuevoEstatus) {
    try {
        await fetch(`${SUPABASE_URL}/rest/v1/proyectos?id=eq.${id}`, {
            method: 'PATCH',
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ estatus: nuevoEstatus, fecha_actualizacion: new Date().toISOString() })
        });
        cargarProyectos(); cargarDashboard();
        alert('✅ Estatus actualizado');
    } catch (error) { alert('❌ Error al actualizar'); }
}

async function verDetalleProyecto(id) {
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/proyectos?id=eq.${id}&select=*,clientes(*)`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const p = await response.json();
        let modal = document.getElementById('modal'), modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `<h3 class="text-xl font-bold mb-4">Detalle del Proyecto</h3><div class="space-y-3"><p><strong>ID:</strong> ${p[0].proyecto_id}</p><p><strong>Estatus:</strong> ${p[0].estatus}</p><p><strong>Cliente:</strong> ${p[0].clientes?.nombre || 'No disponible'}</p><p><strong>Teléfono:</strong> ${p[0].clientes?.telefono || 'No disponible'}</p><p><strong>Email:</strong> ${p[0].clientes?.email || 'No disponible'}</p><p><strong>Dirección:</strong> ${p[0].clientes?.direccion || 'No disponible'}</p><p><strong>Tipo servicio:</strong> ${p[0].tipo_servicio}</p><p><strong>Descripción:</strong> ${p[0].descripcion || 'No especificada'}</p><p><strong>Fecha:</strong> ${new Date(p[0].fecha_creacion).toLocaleString()}</p></div>`;
        modal.style.display = 'flex';
    } catch (error) { alert('Error al cargar detalle'); }
}

async function eliminarProyecto(id) {
    if (confirm('¿Eliminar este proyecto?')) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/proyectos?id=eq.${id}`, { method: 'DELETE', headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } });
            cargarProyectos(); cargarDashboard();
            alert('✅ Proyecto eliminado');
        } catch (error) { alert('❌ Error al eliminar'); }
    }
}

// ==================== MENSAJES ====================
async function cargarMensajes() {
    let tbody = document.getElementById('mensajesTable');
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/mensajes_contacto?order=fecha_envio.desc`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const mensajes = await response.json();
        if (mensajes.length === 0) { tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">No hay mensajes</td></tr>'; return; }
        tbody.innerHTML = mensajes.map(m => `<tr class="${!m.leido ? 'bg-yellow-50' : ''}"><td>${m.nombre}</td><td>${m.email}</td><td>${m.asunto}</td><td class="max-w-xs truncate">${m.mensaje.substring(0, 50)}${m.mensaje.length > 50 ? '...' : ''}</td><td>${!m.leido ? '<span class="status-badge status-cotizacion">No leído</span>' : '<span class="status-badge status-finalizado">Leído</span>'}</td><td><button onclick="verMensaje('${m.id}')" class="btn-edit mr-1">Ver</button><button onclick="eliminarMensaje('${m.id}')" class="btn-delete">Eliminar</button></td></tr>`).join('');
    } catch (error) { tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-red-500">Error al cargar</td></tr>'; }
}

async function verMensaje(id) {
    try {
        await fetch(`${SUPABASE_URL}/rest/v1/mensajes_contacto?id=eq.${id}`, { method: 'PATCH', headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ leido: true }) });
        const response = await fetch(`${SUPABASE_URL}/rest/v1/mensajes_contacto?id=eq.${id}`, { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } });
        const m = await response.json();
        let modal = document.getElementById('modal'), modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `<h3 class="text-xl font-bold mb-4">Mensaje de ${m[0].nombre}</h3><div class="space-y-3"><p><strong>Email:</strong> ${m[0].email}</p><p><strong>Teléfono:</strong> ${m[0].telefono || 'No especificado'}</p><p><strong>Asunto:</strong> ${m[0].asunto}</p><p><strong>Mensaje:</strong></p><p class="p-3 bg-gray-50 rounded-lg">${m[0].mensaje}</p><p><strong>Fecha:</strong> ${new Date(m[0].fecha_envio).toLocaleString()}</p></div>`;
        modal.style.display = 'flex';
        cargarMensajes(); cargarDashboard();
    } catch (error) { alert('Error al ver mensaje'); }
}

async function eliminarMensaje(id) {
    if (confirm('¿Eliminar este mensaje?')) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/mensajes_contacto?id=eq.${id}`, { method: 'DELETE', headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } });
            cargarMensajes(); cargarDashboard();
            alert('✅ Mensaje eliminado');
        } catch (error) { alert('❌ Error al eliminar'); }
    }
}

// ==================== MATERIALES ====================
async function cargarMateriales() {
    let tbody = document.getElementById('materialesTable');
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/materiales?order=nombre.asc`, {
            headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
        });
        const materiales = await response.json();
        if (materiales.length === 0) { tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-gray-500">No hay materiales</td></tr>'; return; }
        tbody.innerHTML = materiales.map(m => `<tr><td>${m.nombre}</td><td>${m.categoria || '-'}</td><td>$${m.costo_unitario?.toFixed(2) || '0'}</td><td>${m.unidades_almacen || 0}</td><td><button onclick="editarMaterial('${m.id}')" class="btn-edit mr-1">Editar</button><button onclick="eliminarMaterial('${m.id}')" class="btn-delete">Eliminar</button></td></tr>`).join('');
    } catch (error) { tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-red-500">Error al cargar</td></tr>'; }
}

function mostrarModalAgregarMaterial() {
    let modal = document.getElementById('modal'), modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `<h3 class="text-xl font-bold mb-4">Agregar Material</h3><form id="formMaterial" onsubmit="agregarMaterial(event)"><div class="mb-3"><label class="block text-gray-700 mb-1">Nombre *</label><input type="text" id="nombreMaterial" required class="w-full px-3 py-2 border rounded-lg"></div><div class="mb-3"><label class="block text-gray-700 mb-1">Categoría</label><select id="categoriaMaterial" class="w-full px-3 py-2 border rounded-lg"><option value="Cables">Cables</option><option value="Interruptores">Interruptores</option><option value="Contactos">Contactos</option><option value="Iluminación">Iluminación</option><option value="Centros de Carga">Centros de Carga</option><option value="Pastillas">Pastillas</option></select></div><div class="mb-3"><label class="block text-gray-700 mb-1">Costo Unitario</label><input type="number" id="costoMaterial" step="0.01" class="w-full px-3 py-2 border rounded-lg"></div><div class="mb-3"><label class="block text-gray-700 mb-1">Unidades en almacén</label><input type="number" id="unidadesMaterial" class="w-full px-3 py-2 border rounded-lg"></div><div class="flex justify-end gap-2"><button type="button" onclick="cerrarModal()" class="px-4 py-2 bg-gray-300 rounded-lg">Cancelar</button><button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-lg">Guardar</button></div></form>`;
    modal.style.display = 'flex';
}

async function agregarMaterial(event) {
    event.preventDefault();
    let nombre = document.getElementById('nombreMaterial').value;
    let categoria = document.getElementById('categoriaMaterial').value;
    let costo_unitario = parseFloat(document.getElementById('costoMaterial').value) || 0;
    let unidades_almacen = parseInt(document.getElementById('unidadesMaterial').value) || 0;
    try {
        await fetch(`${SUPABASE_URL}/rest/v1/materiales`, { method: 'POST', headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre, categoria, costo_unitario, unidades_almacen }) });
        cerrarModal(); cargarMateriales();
        alert('✅ Material agregado');
    } catch (error) { alert('❌ Error al agregar'); }
}

function cerrarModal() { document.getElementById('modal').style.display = 'none'; }