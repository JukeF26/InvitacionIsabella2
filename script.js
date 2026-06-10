document.addEventListener("DOMContentLoaded", () => {
    const latIzq = document.querySelector('.lat-izq');
    const latDer = document.querySelector('.lat-der');
    const cards = document.querySelectorAll('.caja-revelar');

    let targetY = window.scrollY;
    let currentY = window.scrollY;

    const leaves = [];
    const numLeavesPerSide = 12;

    // Función constructora con dirección configurable (-1 cae desde arriba, 1 sube desde abajo)
    function createLeaves(container, direction) {
        if (!container) return;

        let containerHeight = container.getBoundingClientRect().height;
        if (containerHeight === 0) containerHeight = window.innerHeight;

        for (let i = 0; i < numLeavesPerSide; i++) {
            const el = document.createElement('div');
            el.classList.add('hoja');

            let x;
            let isMobile = window.innerWidth <= 768;
            let leafSize = 75; // The physical max width of the leaves
            
            if (container.classList.contains('lat-der')) {
                 // Orilla derecha: colocar cerca del borde local derecho del contenedor (offsetWidth - leafSize)
                 let edgeRight = container.offsetWidth - leafSize; 
                 if (isMobile) {
                      x = edgeRight - Math.random() * 15; // Pegadísimo al borde y muy poquito centro
                 } else {
                      x = edgeRight - 15 - Math.random() * 30; // Un poco de espacio y más variación
                 }
            } else {
                 // Orilla izquierda: cerca del 0 local
                 if (isMobile) {
                      x = -10 + Math.random() * 15; // Apenas fuera de la pantalla, evitando cortarla fuerte
                 } else {
                      x = -15 + Math.random() * 30; // Apenas fuera de pantalla, un poco más centro
                 }
            }
            
            let y = Math.random() * containerHeight;
            let rot = Math.random() * 360;
            let scale = 0.5 + Math.random() * 0.7;

            let speed = 0.8 + Math.random() * 2;
            let windFactor = (Math.random() < 0.5 ? -1 : 1) * (0.1 + Math.random() * 0.4);

            el.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`;
            container.appendChild(el);

            leaves.push({
                el: el,
                container: container,
                x: x,
                y: y,
                rot: rot,
                scale: scale,
                speed: speed,
                windFactor: windFactor,
                dir: direction
            });
        }
    }

    // El lado izquierdo regenera hojas desde el inicio (caen hacia abajo) -> dir = -1
    createLeaves(latIzq, -1);

    // El lado derecho regenera hojas desde el inferior (vuelan hacia arriba) -> dir = 1
    createLeaves(latDer, 1);

    window.addEventListener('scroll', () => {
        targetY = window.scrollY;
    }, { passive: true });

    function renderLoop() {
        let diff = targetY - currentY;
        currentY += diff * 0.04;

        let velocity = diff * 0.04;

        leaves.forEach(leaf => {
            leaf.rot += velocity * leaf.windFactor;

            // La dirección invierte matemáticamente hacia donde es arrastrada la hoja.
            // Si scrolleas hacia abajo (velocity positiva) y dir=-1, leaf.y aumenta, es decir CAEN.
            leaf.y -= velocity * leaf.speed * leaf.dir;

            let h = leaf.container.offsetHeight;
            if (h === 0) h = window.innerHeight;

            if (leaf.y < -120) leaf.y += h + 240;
            if (leaf.y > h + 120) leaf.y -= h + 240;

            leaf.el.style.transform = `translate(${leaf.x}px, ${leaf.y}px) rotate(${leaf.rot}deg) scale(${leaf.scale})`;
        });

        // Lógica de enfoque para las cajas de contenido
        const viewportCenter = window.innerHeight / 2;
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;

        cards.forEach((card, index) => {
            const rect = card.getBoundingClientRect();
            const cardCenter = rect.top + rect.height / 2;
            const dist = Math.abs(viewportCenter - cardCenter);
            
            // 1. Crear una "meseta" de enfoque (Plateau)
            // Si la tarjeta está a menos de 100px del centro, su dist efectiva es 0
            const plateau = 100;
            const effectiveDist = Math.max(0, dist - plateau);
            
            const focusRange = windowHeight * 0.5; 
            let focusIntensity = 1 - Math.min(effectiveDist / focusRange, 1);
            
            // 2. Compensación de Extremos (Header y Despedida)
            // Si estamos al inicio, el primer elemento (index 0) tiene focus extra
            if (index === 0) {
                const topBoost = Math.max(0, 1 - (scrollY / 300));
                focusIntensity = Math.max(focusIntensity, topBoost);
            }
            // Si estamos al final, el último elemento tiene focus extra
            if (index === cards.length - 1) {
                const distanceFromBottom = documentHeight - (scrollY + windowHeight);
                const bottomBoost = Math.max(0, 1 - (distanceFromBottom / 300));
                focusIntensity = Math.max(focusIntensity, bottomBoost);
            }

            // 3. Aplicar estilos con visibilidad base mejorada (0.35)
            focusIntensity = Math.pow(focusIntensity, 1.2); 
            card.style.opacity = 0.35 + (focusIntensity * 0.65);
            card.style.transform = `scale(${0.98 + (focusIntensity * 0.02)})`;
        });

        requestAnimationFrame(renderLoop);
    }

    renderLoop();
});
