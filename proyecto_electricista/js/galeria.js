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

// ==================== CONFIGURACIÓN DE SUPABASE ====================
const SUPABASE_URL = 'https://rixxwwcpkpkpcaxfgxzoj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6Rjx27mkUBR4_oFTocRx7Q_oXqvWXbF';

// ==================== CARGAR GALERÍA DESDE BASE DE DATOS ====================
async function cargarGaleriaDesdeDB() {
    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/galeria?select=*`, {
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`
            }
        });

        if (!response.ok) {
            return;
        }

        const items = await response.json();
        if (!items || items.length === 0) return;

        const grid = document.getElementById('galleryGrid');
        if (!grid) return;

        grid.innerHTML = items.map(item => {
            const imagen = item.imagen || item.url || item.src || 'img/servicio-residencial.jpg';
            const titulo = item.titulo || item.nombre || item.title || 'Proyecto eléctrico';
            const descripcion = item.descripcion || item.detalle || item.descripcion_corta || 'Trabajo eléctrico realizado';
            const categoria = item.categoria || item.tipo || 'otros';
            return `
                <div class="gallery-item" data-categoria="${categoria}" onclick="abrirModal('${imagen}', '${titulo}', '${descripcion}')">
                    <img src="${imagen}" alt="${titulo}" class="object-cover w-full h-full" onerror="this.src='img/servicio-residencial.jpg'">
                    <div class="gallery-overlay">
                        <h3>${titulo}</h3>
                        <p>${descripcion}</p>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('No se pudo cargar la galería desde la base de datos:', error);
    }
}

cargarGaleriaDesdeDB();

// ==================== FILTROS DE GALERÍA ====================
function filtrarGaleria(categoria) {
    const items = document.querySelectorAll('.gallery-item');
    const botones = document.querySelectorAll('.filter-btn');
    
    // Actualizar botón activo
    botones.forEach(btn => {
        if (btn.getAttribute('data-filter') === categoria) {
            btn.classList.add('active');
            btn.classList.remove('bg-gray-200', 'text-gray-700');
            btn.classList.add('bg-blue-600', 'text-white');
        } else {
            btn.classList.remove('active', 'bg-blue-600', 'text-white');
            btn.classList.add('bg-gray-200', 'text-gray-700');
        }
    });
    
    // Filtrar elementos
    items.forEach(item => {
        if (categoria === 'todos' || item.getAttribute('data-categoria') === categoria) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// ==================== MODAL PARA VER IMAGEN AMPLIADA ====================
function abrirModal(imgSrc, titulo, descripcion) {
    const modal = document.getElementById('modal');
    const modalImg = document.getElementById('modalImg');
    const modalCaption = document.getElementById('modalCaption');
    
    modal.style.display = 'block';
    modalImg.src = imgSrc;
    modalCaption.innerHTML = `<strong>${titulo}</strong><br>${descripcion}`;
}

function cerrarModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
}

// Cerrar modal con tecla ESC
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        cerrarModal();
    }
});

console.log('Página de galería cargada correctamente');