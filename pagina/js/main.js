// GameNova - JavaScript Principal Corregido
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 GameNova iniciando...');
    
    // Inicializar componentes
    initNavigation();
    initModal();
    setupSmoothScrolling();
    
    // Cargar datos
    setTimeout(() => {
        loadNews();
        loadForumTopics();
    }, 100);
    
    // Efectos visuales
    setupParticleEffect();
    setupScrollAnimations();
});

// Navegación responsive
function initNavigation() {
    const mobileMenu = document.querySelector('.mobile-menu');
    const nav = document.querySelector('.nav ul');
    
    if (mobileMenu && nav) {
        mobileMenu.addEventListener('click', () => {
            const isVisible = nav.style.display === 'flex';
            nav.style.display = isVisible ? 'none' : 'flex';
            
            if (!isVisible) {
                nav.style.position = 'absolute';
                nav.style.top = '100%';
                nav.style.left = '0';
                nav.style.right = '0';
                nav.style.backgroundColor = 'rgba(15, 15, 27, 0.95)';
                nav.style.backdropFilter = 'blur(10px)';
                nav.style.flexDirection = 'column';
                nav.style.padding = '20px';
                nav.style.gap = '15px';
            }
        });
        
        const navLinks = document.querySelectorAll('.nav ul li a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 992) {
                    nav.style.display = 'none';
                }
            });
        });
    }
}

// Modal para nuevo tema del foro
function initModal() {
    const modal = document.getElementById('topic-modal');
    const newTopicBtn = document.getElementById('new-topic-btn');
    const closeBtn = document.querySelector('.close');
    const topicForm = document.getElementById('topic-form');
    
    if (newTopicBtn && modal) {
        newTopicBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
        });
        
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
        
        if (topicForm) {
            topicForm.addEventListener('submit', (e) => {
                e.preventDefault();
                createNewTopic();
            });
        }
    }
}

// Cargar noticias desde la API
async function loadNews() {
    const newsContainer = document.getElementById('news-container');
    
    if (!newsContainer) {
        console.error('❌ No se encontró el contenedor de noticias');
        return;
    }
    
    try {
        console.log('📰 Cargando noticias...');
        const response = await fetch('/api/news');
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const news = await response.json();
        console.log('✅ Noticias cargadas:', news.length);
        
        if (news && news.length > 0) {
            displayNews(news, newsContainer);
        } else {
            displaySampleNews(newsContainer);
        }
    } catch (error) {
        console.error('❌ Error cargando noticias:', error);
        displaySampleNews(newsContainer);
    }
}
const API_URL = "http://192.168.80.66:5000";
// Mostrar noticias
function displayNews(news, container) {
    container.innerHTML = '';
    news.forEach(item => {
        const newsCard = createNewsCard(item);
        container.appendChild(newsCard);
    });
}

// Crear tarjeta de noticia
function createNewsCard(newsItem) {
    const card = document.createElement('div');
    card.className = 'news-card';
    
    card.innerHTML = `
        <div class="news-image">
            <img src="${newsItem.image}" alt="${newsItem.title}" onerror="this.src='https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=400&fit=crop'">
        </div>
        <div class="news-content">
            <div class="news-date">${formatDate(newsItem.date)}</div>
            <h3 class="news-title">${newsItem.title}</h3>
            <p class="news-excerpt">${newsItem.excerpt || newsItem.content.substring(0, 100) + '...'}</p>
            <a href="#" class="read-more">Leer más <i class="fas fa-arrow-right"></i></a>
        </div>
    `;
    
    return card;
}

// Mostrar noticias de ejemplo
function displaySampleNews(container) {
    console.log('📋 Mostrando noticias de ejemplo');
    
    const sampleNews = [
        {
            title: 'Kingdom Come: Deliverance 2 - Fecha confirmada',
            excerpt: 'Warhorse Studios confirma la fecha de lanzamiento para la esperada secuela.',
            date: new Date().toISOString(),
            image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=400&fit=crop'
        },
        {
            title: 'Nuevo tráiler de Donkey Kong Bananza',
            excerpt: 'Nintendo revela nuevo tráiler con mundos inéditos y personajes sorpresa.',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            image: 'https://images.unsplash.com/photo-1551103782-8ab07afd45c1?w=600&h=400&fit=crop'
        },
        {
            title: 'Gameplay de Clair Obscur: Expedition 33',
            excerpt: '20 minutos de gameplay mostrando el sistema de combate táctico.',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            image: 'https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?w=600&h=400&fit=crop'
        }
    ];
    
    displayNews(sampleNews, container);
}

// Cargar temas del foro desde la API
async function loadForumTopics() {
    const topicsContainer = document.getElementById('topics-container');
    
    if (!topicsContainer) {
        console.error('❌ No se encontró el contenedor de temas');
        return;
    }
    
    try {
        console.log('💬 Cargando temas del foro...');
        const response = await fetch('/api/forum/topics');
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const topics = await response.json();
        console.log('✅ Temas cargados:', topics.length);
        
        if (topics && topics.length > 0) {
            displayForumTopics(topics, topicsContainer);
        } else {
            displaySampleTopics(topicsContainer);
        }
    } catch (error) {
        console.error('❌ Error cargando temas:', error);
        displaySampleTopics(topicsContainer);
    }
}

// Mostrar temas del foro
function displayForumTopics(topics, container) {
    container.innerHTML = '';
    topics.forEach(topic => {
        const topicItem = createTopicItem(topic);
        container.appendChild(topicItem);
    });
}

// Crear elemento de tema del foro
function createTopicItem(topic) {
    const item = document.createElement('div');
    item.className = 'topic-item';
    
    item.innerHTML = `
        <div class="topic-header">
            <h4 class="topic-title">${topic.title}</h4>
            <span class="topic-author">Por: ${topic.author}</span>
        </div>
        <p class="topic-preview">${topic.content.substring(0, 150)}...</p>
        <div class="topic-meta">
            <span><i class="far fa-comment"></i> ${topic.replies || 0} respuestas</span>
            <span><i class="far fa-eye"></i> ${topic.views || 1} vistas</span>
            <span><i class="far fa-clock"></i> ${formatDate(topic.date)}</span>
        </div>
    `;
    
    return item;
}

// Mostrar temas de ejemplo
function displaySampleTopics(container) {
    console.log('📋 Mostrando temas de ejemplo');
    
    const sampleTopics = [
        {
            title: '¿Cuál es tu juego más esperado de 2025?',
            author: 'GamerPro23',
            content: 'Con tantos lanzamientos anunciados, me pregunto cuál es el juego que más están esperando.',
            replies: 42,
            views: 320,
            date: new Date().toISOString()
        },
        {
            title: 'Análisis de Clair Obscur: Expedition 33',
            author: 'RPGExpert',
            content: 'He tenido la oportunidad de jugar la demo y las mecánicas de combate son increíbles.',
            replies: 18,
            views: 215,
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    displayForumTopics(sampleTopics, container);
}

// Crear nuevo tema del foro
async function createNewTopic() {
    const titleInput = document.getElementById('topic-title');
    const contentInput = document.getElementById('topic-content');
    const modal = document.getElementById('topic-modal');
    
    const newTopic = {
        title: titleInput.value,
        content: contentInput.value,
        author: 'UsuarioActual'
    };
    
    try {
        const response = await fetch('/api/forum/topics', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newTopic)
        });
        
        if (response.ok) {
            loadForumTopics();
            modal.style.display = 'none';
            titleInput.value = '';
            contentInput.value = '';
            showNotification('Tema creado exitosamente', 'success');
        } else {
            throw new Error('Error al crear el tema');
        }
    } catch (error) {
        console.error('Error creating topic:', error);
        showNotification('Error al crear el tema', 'error');
    }
}

// Formatear fecha
function formatDate(dateString) {
    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            return 'Hoy';
        } else if (diffDays === 2) {
            return 'Ayer';
        } else if (diffDays <= 7) {
            return `Hace ${diffDays - -4} días`;
        } else {
            return date.toLocaleDateString('es-ES', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });
        }
    } catch (e) {
        return 'Fecha reciente';
    }
}

// Navegación suave
function setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const targetId = link.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Efecto de partículas en el hero
function setupParticleEffect() {
    const particlesContainer = document.querySelector('.particles');
    
    if (!particlesContainer) return;
    
    // Crear partículas dinámicamente
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = `${Math.random() * 5 + 2}px`;
        particle.style.height = particle.style.width;
        particle.style.backgroundColor = `rgba(${Math.random() * 100 + 100}, ${Math.random() * 100 + 100}, 255, ${Math.random() * 0.5 + 0.2})`;
        particle.style.borderRadius = '50%';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animation = `float ${Math.random() * 10 + 10}s infinite ease-in-out`;
        particle.style.animationDelay = `${Math.random() * 5}s`;
        
        particlesContainer.appendChild(particle);
    }
    
    // Añadir keyframes para la animación de flotar
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% {
                transform: translate(0, 0);
            }
            25% {
                transform: translate(${Math.random() * 50 - 25}px, ${Math.random() * 50 - 25}px);
            }
            50% {
                transform: translate(${Math.random() * 50 - 25}px, ${Math.random() * 50 - 25}px);
            }
            75% {
                transform: translate(${Math.random() * 50 - 25}px, ${Math.random() * 50 - 25}px);
            }
        }
    `;
    document.head.appendChild(style);
}

// Animaciones al hacer scroll
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    const elementsToAnimate = document.querySelectorAll('.news-card, .store-card, .topic-item');
    elementsToAnimate.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Mostrar notificaciones
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 20px',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '600',
        zIndex: '3000',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });
    
    if (type === 'success') {
        notification.style.backgroundColor = '#00cc99';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#ff4d4d';
    } else {
        notification.style.backgroundColor = '#6c63ff';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Manejo de errores de imágenes
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function() {
            this.src = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=300&fit=crop';
        });
    });
});
// ==================== SISTEMA DE AUTENTICACIÓN CORREGIDO ====================

let currentUser = null;
let sessionToken = localStorage.getItem('sessionToken');

// Inicializar sistema de autenticación
function initAuth() {
    initAuthModals();
    
    // Verificar si hay una sesión guardada
    if (sessionToken) {
        console.log("🔍 Sesión encontrada, verificando...");
        verifySession();
    } else {
        console.log("🔍 No hay sesión guardada");
        updateAuthUI();
    }
}

// Inicializar modales de autenticación
function initAuthModals() {
    const loginBtn = document.querySelector('.btn-login');
    const registerBtn = document.querySelector('.btn-register');
    
    // Abrir modales desde botones del header
    if (loginBtn) {
        loginBtn.addEventListener('click', () => openModal('login-modal'));
    }
    
    if (registerBtn) {
        registerBtn.addEventListener('click', () => openModal('register-modal'));
    }
    
    // Cambiar entre login y registro
    document.getElementById('switch-to-register')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal('login-modal');
        openModal('register-modal');
    });
    
    document.getElementById('switch-to-login')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal('register-modal');
        openModal('login-modal');
    });
    
    // Envío de formularios
    document.getElementById('login-form')?.addEventListener('submit', handleLogin);
    document.getElementById('register-form')?.addEventListener('submit', handleRegister);
    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    
    // Cerrar modales con el botón X
    document.querySelectorAll('.close[data-modal]').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            const modalId = e.target.getAttribute('data-modal');
            closeModal(modalId);
        });
    });
    
    // Cerrar modales al hacer clic fuera
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Manejar registro
async function handleRegister(e) {
    e.preventDefault();
    console.log("🔐 Iniciando registro...");
    
    const submitBtn = document.getElementById('register-submit');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    // Validaciones
    if (password !== confirmPassword) {
        showNotification('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
    // Mostrar loading
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    submitBtn.disabled = true;
    
    try {
        console.log("📤 Enviando petición de registro...");
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                username: username, 
                email: email, 
                password: password 
            })
        });
        
        console.log("📥 Respuesta recibida:", response.status);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("📦 Datos de respuesta:", data);
        
        if (data.success) {
            showNotification('¡Cuenta creada exitosamente!', 'success');
            closeModal('register-modal');
            
            // Guardar sesión
            sessionToken = data.session_token;
            localStorage.setItem('sessionToken', sessionToken);
            currentUser = data.user;
            
            updateAuthUI();
            
            // Limpiar formulario
            document.getElementById('register-form').reset();
        } else {
            showNotification(data.error || 'Error en el registro', 'error');
        }
    } catch (error) {
        console.error("❌ Error en registro:", error);
        showNotification('Error de conexión con el servidor', 'error');
    } finally {
        // Ocultar loading
        btnText.style.display = 'flex';
        btnLoading.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Manejar login
async function handleLogin(e) {
    e.preventDefault();
    console.log("🔐 Iniciando login...");
    
    const submitBtn = document.getElementById('login-submit');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    // Mostrar loading
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    submitBtn.disabled = true;
    
    try {
        console.log("📤 Enviando petición de login...");
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                username: username, 
                password: password 
            })
        });
        
        console.log("📥 Respuesta recibida:", response.status);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("📦 Datos de respuesta:", data);
        
        if (data.success) {
            showNotification(`¡Bienvenido, ${data.user.username}!`, 'success');
            closeModal('login-modal');
            
            // Guardar sesión
            sessionToken = data.session_token;
            localStorage.setItem('sessionToken', sessionToken);
            currentUser = data.user;
            
            updateAuthUI();
            
            // Limpiar formulario
            document.getElementById('login-form').reset();
        } else {
            showNotification(data.error || 'Error en el login', 'error');
        }
    } catch (error) {
        console.error("❌ Error en login:", error);
        showNotification('Error de conexión con el servidor', 'error');
    } finally {
        // Ocultar loading
        btnText.style.display = 'flex';
        btnLoading.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Manejar logout
async function handleLogout() {
    try {
        console.log("🔐 Cerrando sesión...");
        const response = await fetch('/api/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ session_token: sessionToken })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Sesión cerrada', 'success');
        }
    } catch (error) {
        console.error("❌ Error en logout:", error);
    } finally {
        // Limpiar datos de todas formas
        sessionToken = null;
        currentUser = null;
        localStorage.removeItem('sessionToken');
        updateAuthUI();
        closeModal('profile-modal');
    }
}

// Verificar sesión
async function verifySession() {
    if (!sessionToken) {
        console.log("❌ No hay token de sesión");
        return;
    }
    
    try {
        console.log("🔍 Verificando sesión...");
        const response = await fetch('/api/user/profile', {
            headers: {
                'Authorization': `Bearer ${sessionToken}`
            }
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("📦 Datos de perfil:", data);
        
        if (data.success) {
            currentUser = data.user;
            console.log("✅ Sesión válida para:", currentUser.username);
            updateAuthUI();
        } else {
            console.log("❌ Sesión inválida");
            // Sesión inválida, limpiar
            sessionToken = null;
            localStorage.removeItem('sessionToken');
            updateAuthUI();
        }
    } catch (error) {
        console.error("❌ Error verificando sesión:", error);
        // Error de conexión, limpiar sesión
        sessionToken = null;
        localStorage.removeItem('sessionToken');
        updateAuthUI();
    }
}

// Actualizar interfaz según estado de autenticación
function updateAuthUI() {
    const authButtons = document.querySelector('.auth-buttons');
    
    if (!authButtons) {
        console.log("❌ No se encontró el contenedor auth-buttons");
        return;
    }
    
    if (currentUser) {
        // Usuario logueado
        console.log("👤 Actualizando UI para usuario:", currentUser.username);
        authButtons.innerHTML = `
            <div class="user-profile" id="user-profile-btn">
                <img src="${currentUser.avatar_url}" alt="${currentUser.username}" class="user-avatar" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face'">
                <span class="user-name">${currentUser.username}</span>
            </div>
        `;
        
        // Agregar evento para abrir perfil
        setTimeout(() => {
            const profileBtn = document.getElementById('user-profile-btn');
            if (profileBtn) {
                profileBtn.addEventListener('click', openProfileModal);
            }
        }, 100);
        
    } else {
        // Usuario no logueado
        console.log("👤 Actualizando UI para usuario no logueado");
        authButtons.innerHTML = `
            <button class="btn-login">Iniciar Sesión</button>
            <button class="btn-register">Registrarse</button>
        `;
        
        // Re-inicializar eventos de los botones
        setTimeout(() => {
            initAuthModals();
        }, 100);
    }
}

// Abrir modal de perfil
function openProfileModal() {
    if (!currentUser) return;
    
    const profileContent = document.getElementById('profile-content');
    if (!profileContent) return;
    
    profileContent.innerHTML = `
        <img src="${currentUser.avatar_url}" alt="${currentUser.username}" class="profile-avatar" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face'">
        <h3>${currentUser.username}</h3>
        <div class="profile-details">
            <div class="profile-detail">
                <label>Email:</label>
                <span>${currentUser.email}</span>
            </div>
            <div class="profile-detail">
                <label>Miembro desde:</label>
                <span>${formatDate(currentUser.created_at)}</span>
            </div>
            <div class="profile-detail">
                <label>ID de usuario:</label>
                <span>#${currentUser.id}</span>
            </div>
        </div>
    `;
    
    openModal('profile-modal');
}

// Funciones auxiliares para modales
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// ==================== INTEGRACIÓN CON EL SISTEMA EXISTENTE ====================

// Modificar la función principal para incluir auth
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 GameNova iniciando...');
    
    // Inicializar componentes
    initNavigation();
    initModal();
    initAuth(); // <-- Sistema de autenticación
    setupSmoothScrolling();
    
    // Cargar datos
    setTimeout(() => {
        loadNews();
        loadForumTopics();
    }, 100);
    
    // Efectos visuales
    setupParticleEffect();
    setupScrollAnimations();
});

// Actualizar la función para crear temas (requiere autenticación)
async function createNewTopic() {
    if (!currentUser) {
        showNotification('Debes iniciar sesión para crear temas', 'error');
        openModal('login-modal');
        return;
    }
    
    const titleInput = document.getElementById('topic-title');
    const contentInput = document.getElementById('topic-content');
    const modal = document.getElementById('topic-modal');
    
    const newTopic = {
        title: titleInput.value,
        content: contentInput.value
    };
    
    try {
        const response = await fetch('/api/forum/topics', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionToken}`
            },
            body: JSON.stringify(newTopic)
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadForumTopics();
            modal.style.display = 'none';
            titleInput.value = '';
            contentInput.value = '';
            showNotification('Tema creado exitosamente', 'success');
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        console.error('Error creating topic:', error);
        showNotification('Error al crear el tema', 'error');
    }
}
