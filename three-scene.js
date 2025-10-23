class ThreeScene {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.rayGroup = null;
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.init();
    }

    init() {
        const container = document.getElementById('three-container');
        if (!container) return;

        this.setupScene();
        this.setupCamera();
        this.setupRenderer(container);
        this.createLightRays();
        this.createParticles();
        this.setupLights();
        this.setupEventListeners();
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0a0f0d, 10, 50);
    }

    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 25;
    }

    setupRenderer(container) {
        this.renderer = new THREE.WebGLRenderer({ 
            alpha: true, 
            antialias: true,
            powerPreference: "high-performance"
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        container.appendChild(this.renderer.domElement);
    }

    createLightRays() {
        this.rayGroup = new THREE.Group();
        
        const rayGeometry = new THREE.PlaneGeometry(0.5, 20);
        const rayMaterial = new THREE.MeshBasicMaterial({
            color: 0x4a7c59,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });

        // Create multiple light rays
        for (let i = 0; i < 8; i++) {
            const ray = new THREE.Mesh(rayGeometry, rayMaterial);
            
            // Position rays in a circular pattern
            const angle = (i / 8) * Math.PI * 2;
            const radius = 15;
            
            ray.position.x = Math.cos(angle) * radius;
            ray.position.y = Math.sin(angle) * radius;
            ray.rotation.z = angle + Math.PI / 2;
            
            // Store initial properties for animation
            ray.userData = {
                initialY: ray.position.y,
                speed: 0.5 + Math.random() * 0.5,
                amplitude: 2 + Math.random() * 3
            };
            
            this.rayGroup.add(ray);
        }
        
        this.scene.add(this.rayGroup);
    }

    createParticles() {
        const particleCount = 200;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            // Random positions in a sphere
            const radius = 20;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i + 2] = radius * Math.cos(phi);
            
            // Gold and green color palette
            const colorChoice = Math.random();
            if (colorChoice < 0.3) {
                // Gold color
                colors[i] = 0.85;     // R
                colors[i + 1] = 0.65; // G
                colors[i + 2] = 0.13; // B
            } else if (colorChoice < 0.6) {
                // Green color
                colors[i] = 0.29;     // R
                colors[i + 1] = 0.49; // G
                colors[i + 2] = 0.35; // B
            } else {
                // Light green
                colors[i] = 0.42;     // R
                colors[i + 1] = 0.67; // G
                colors[i + 2] = 0.49; // B
            }
        }

        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const particleMaterial = new THREE.PointsMaterial({
            size: 0.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            sizeAttenuation: true
        });

        this.particles = new THREE.Points(particleGeometry, particleMaterial);
        this.scene.add(this.particles);
    }

    setupLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        // Directional light for the rays
        const directionalLight = new THREE.DirectionalLight(0x4a7c59, 0.5);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);
        
        // Point light for particles
        const pointLight = new THREE.PointLight(0x6baa7e, 0.8, 100);
        pointLight.position.set(0, 0, 10);
        this.scene.add(pointLight);
    }

    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', this.handleResize.bind(this));
        
        // Mouse move for interactive effects
        window.addEventListener('mousemove', this.handleMouseMove.bind(this));
        
        // Touch move for mobile devices
        window.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: true });
    }

    handleResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    handleMouseMove(event) {
        this.mouseX = (event.clientX - window.innerWidth / 2) * 0.0001;
        this.mouseY = (event.clientY - window.innerHeight / 2) * 0.0001;
    }

    handleTouchMove(event) {
        if (event.touches.length > 0) {
            this.mouseX = (event.touches[0].clientX - window.innerWidth / 2) * 0.0001;
            this.mouseY = (event.touches[0].clientY - window.innerHeight / 2) * 0.0001;
        }
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        
        const time = Date.now() * 0.001;
        
        // Animate light rays
        if (this.rayGroup) {
            this.rayGroup.children.forEach((ray, index) => {
                const { initialY, speed, amplitude } = ray.userData;
                ray.position.y = initialY + Math.sin(time * speed) * amplitude;
                ray.rotation.z += 0.002 * speed;
                
                // Pulsing opacity
                ray.material.opacity = 0.2 + Math.sin(time * speed * 2) * 0.1;
            });
            
            // Rotate entire ray group
            this.rayGroup.rotation.z += 0.001;
        }
        
        // Animate particles
        if (this.particles) {
            this.particles.rotation.x += 0.001;
            this.particles.rotation.y += 0.002;
            
            // Gentle floating motion
            const positions = this.particles.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += Math.sin(time + i) * 0.01;
                positions[i + 1] += Math.cos(time + i) * 0.008;
            }
            this.particles.geometry.attributes.position.needsUpdate = true;
        }
        
        // Subtle camera movement based on mouse
        this.camera.position.x += (this.mouseX * 5 - this.camera.position.x) * 0.05;
        this.camera.position.y += (-this.mouseY * 5 - this.camera.position.y) * 0.05;
        this.camera.lookAt(this.scene.position);
        
        this.renderer.render(this.scene, this.camera);
    }

    // Cleanup method
    destroy() {
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.forceContextLoss();
        }
        
        window.removeEventListener('resize', this.handleResize.bind(this));
        window.removeEventListener('mousemove', this.handleMouseMove.bind(this));
        window.removeEventListener('touchmove', this.handleTouchMove.bind(this));
    }
}

// Initialize Three.js scene when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if WebGL is supported
    if (typeof THREE !== 'undefined' && !!window.WebGLRenderingContext) {
        try {
            new ThreeScene();
        } catch (error) {
            console.warn('Three.js initialization failed:', error);
            // Fallback: Hide the container if WebGL fails
            const container = document.getElementById('three-container');
            if (container) {
                container.style.display = 'none';
            }
        }
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    // Could implement pause/resume logic here for better performance
});