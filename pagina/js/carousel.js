// Carrusel 3D interactivo
class Carousel3D {
    constructor(container) {
        this.container = container;
        this.carousel = container.querySelector('.carousel');
        this.items = Array.from(container.querySelectorAll('.carousel-item'));
        this.prevBtn = container.querySelector('.carousel-control.prev');
        this.nextBtn = container.querySelector('.carousel-control.next');
        this.currentIndex = 0;
        
        this.init();
    }
    
    init() {
        // Configurar eventos
        this.prevBtn.addEventListener('click', () => this.prev());
        this.nextBtn.addEventListener('click', () => this.next());
        
        // Configurar eventos de teclado
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prev();
            if (e.key === 'ArrowRight') this.next();
        });
        
        // Inicializar posición de los elementos
        this.updateCarousel();
        
        // Auto-rotación cada 5 segundos
        this.autoRotate = setInterval(() => this.next(), 5000);
        
        // Pausar auto-rotación al hacer hover
        this.container.addEventListener('mouseenter', () => {
            clearInterval(this.autoRotate);
        });
        
        this.container.addEventListener('mouseleave', () => {
            this.autoRotate = setInterval(() => this.next(), 5000);
        });
        
        // Soporte para gestos táctiles
        this.setupTouchEvents();
    }
    
    setupTouchEvents() {
        let startX = 0;
        let endX = 0;
        
        this.container.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        });
        
        this.container.addEventListener('touchmove', (e) => {
            endX = e.touches[0].clientX;
        });
        
        this.container.addEventListener('touchend', () => {
            const diff = startX - endX;
            
            if (Math.abs(diff) > 50) { // Umbral mínimo para considerar un deslizamiento
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
        });
    }
    
    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
        this.updateCarousel('prev');
    }
    
    next() {
        this.currentIndex = (this.currentIndex + 1) % this.items.length;
        this.updateCarousel('next');
    }
    
    updateCarousel(direction) {
        // Remover clases activas anteriores
        this.items.forEach(item => {
            item.classList.remove('active', 'prev', 'next', 'slide-in-left', 'slide-in-right');
        });
        
        // Calcular índices anterior y siguiente
        const prevIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
        const nextIndex = (this.currentIndex + 1) % this.items.length;
        
        // Aplicar clases según posición
        this.items[prevIndex].classList.add('prev');
        this.items[this.currentIndex].classList.add('active');
        this.items[nextIndex].classList.add('next');
        
        // Añadir animación de entrada si hay una dirección
        if (direction === 'prev') {
            this.items[this.currentIndex].classList.add('slide-in-left');
        } else if (direction === 'next') {
            this.items[this.currentIndex].classList.add('slide-in-right');
        }
    }
    
    goTo(index) {
        if (index >= 0 && index < this.items.length) {
            const direction = index > this.currentIndex ? 'next' : 'prev';
            this.currentIndex = index;
            this.updateCarousel(direction);
        }
    }
}

// Inicializar carrusel cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const carouselContainer = document.querySelector('.carousel-container');
    if (carouselContainer) {
        new Carousel3D(carouselContainer);
    }
});