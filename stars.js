// Drifting star field behind every page. Stars burst from the center, then drift and react to the mouse.
function initStars() {
    const container = document.createElement('div');
    container.className = 'stars';
    container.setAttribute('aria-hidden', 'true');
    document.body.prepend(container);

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    // Doubled count (100 -> 200, 38 -> 76) -> Doubled again for better density
    const particleCount = isMobile ? 150 : 400;
    const particles = [];

    // Mouse state
    const mouse = { x: -1000, y: -1000, vx: 0, vy: 0, lastX: -1000, lastY: -1000 };

    // Configuration
    const friction = 0.96; // Slows down particles
    const baseSpeed = 0.2; // Constant drift
    const repulsionRadius = 150;
    const repulsionForce = 0.5;
    const mouseReactionSensitivity = 0.12; // How much stars follow mouse velocity

    const width = window.innerWidth;
    const height = window.innerHeight;

    // Create particles
    for (let i = 0; i < particleCount; i++) {
        const orb = document.createElement('div');
        orb.className = 'star';

        // Random size 2-4px
        const size = Math.random() * 2 + 2;
        orb.style.width = `${size}px`;
        orb.style.height = `${size}px`;

        // Random opacity
        orb.style.opacity = Math.random() * 0.5 + 0.3;

        // Subtle color tint (mostly white/bluish)
        const hue = Math.random() > 0.5 ? 160 : 210; // Teal or Blue
        orb.style.backgroundColor = `hsl(${hue}, 70%, 90%)`;
        if (Math.random() > 0.8) {
            orb.style.boxShadow = `0 0 ${size * 2}px hsla(${hue}, 70%, 60%, 0.4)`;
        }

        container.appendChild(orb);

        // Burst initialization
        // Start at center
        const startX = width / 2;
        const startY = height / 2;

        // Burst velocity: random direction, high speed
        const angle = Math.random() * Math.PI * 2;
        const burstSpeed = Math.random() * 15 + 5; // Speed 5-20 (Balanced)

        particles.push({
            element: orb,
            x: startX,
            y: startY,
            vx: Math.cos(angle) * burstSpeed,
            vy: Math.sin(angle) * burstSpeed,
            baseVx: (Math.random() - 0.5) * baseSpeed * 2,
            baseVy: (Math.random() - 0.5) * baseSpeed * 2,
            friction: friction + Math.random() * 0.02
        });
    }

    // Track mouse with velocity calculation
    document.addEventListener('mousemove', (e) => {
        const currentX = e.clientX;
        const currentY = e.clientY;

        if (mouse.lastX !== -1000) {
            mouse.vx = currentX - mouse.lastX;
            mouse.vy = currentY - mouse.lastY;
        }

        mouse.x = currentX;
        mouse.y = currentY;
        mouse.lastX = currentX;
        mouse.lastY = currentY;
    });

    document.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
        mouse.vx = 0;
        mouse.vy = 0;
        mouse.lastX = -1000;
        mouse.lastY = -1000;
    });

    // Animation Loop
    function animate() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        // Decay mouse velocity
        mouse.vx *= 0.9;
        mouse.vy *= 0.9;

        particles.forEach(p => {
            // 1. Apply Base Drift & Friction
            // Transition from current velocity (burst) to base velocity (drift)
            p.vx += (p.baseVx - p.vx) * (1 - p.friction);
            p.vy += (p.baseVy - p.vy) * (1 - p.friction);

            // 2. Mouse Interaction
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < repulsionRadius) {
                const angle = Math.atan2(dy, dx);
                const force = (repulsionRadius - dist) / repulsionRadius;

                // a. Repulsion
                const push = force * repulsionForce;
                p.vx += Math.cos(angle) * push;
                p.vy += Math.sin(angle) * push;

                // b. Mouse Velocity Reaction ("Stirring" effect)
                p.vx += mouse.vx * force * mouseReactionSensitivity;
                p.vy += mouse.vy * force * mouseReactionSensitivity;
            }

            // 3. Update Position
            p.x += p.vx;
            p.y += p.vy;

            // 4. Wrap around screen (only after burst has spread them out)
            // We add a check to see if velocity is low enough to start wrapping, 
            // or just wrap anyway. Wrapping during burst might look weird if they 
            // hit edge immediately.
            // Simple wrapping:
            if (p.x < -50) p.x = width + 50;
            if (p.x > width + 50) p.x = -50;
            if (p.y < -50) p.y = height + 50;
            if (p.y > height + 50) p.y = -50;

            // 5. Apply to DOM
            p.element.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
        });

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}

document.addEventListener('DOMContentLoaded', initStars);
