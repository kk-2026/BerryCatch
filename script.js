// ============================================
// Berry Catch - Enhanced Version
// Complete game implementation with all modules
// ============================================

// Game Configuration
const CONFIG = {
    canvas: {
        width: 1280,
        height: 720
    },
    player: {
        width: 60,
        height: 60,
        speed: 5,
        startX: 640,
        startY: 600
    },
    berry: {
        width: 30,
        height: 30,
        baseSpeed: 3,
        fastSpeed: 6,
        slowProbability: 0.7,
        goldenProbability: 0.05
    },
    pinecone: {
        width: 30,
        height: 30,
        baseSpeed: 4,
        fastSpeed: 7,
        slowProbability: 0.7
    },
    combo: {
        required: 3,
        duration: 5000,
        multiplier: 2
    },
    dizzy: {
        threshold: 2,
        timeWindow: 30000,
        duration: 3000,
        speedReduction: 0.5
    },
    difficulty: {
        berriesPerLevel: 10,
        speedIncrease: 0.2,
        pineconeIncrease: 0.2,
        fastItemIncrease: 0.1
    },
    maxItems: 80,
    spawnInterval: {
        min: 200,
        max: 400
    },
    berryRush: {
        triggerTime: 30000, // 30秒后触发
        duration: 10000, // 持续10秒
        spawnInterval: 50, // 爆发期间每50ms生成一个
        berryChance: 0.9 // 90%概率生成浆果
    },
    energy: {
        maxEnergy: 100,
        berryEnergy: 10, // 每个浆果增加的能量
        slowTimeDuration: 3000, // 时间减缓持续3秒
        slowTimeSpeedReduction: 0.5 // 速度降低50%
    }
};

// Game State
const GameState = {
    LOADING: 'loading',
    START: 'start',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over'
};

// Game Class
class BerryCatchGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GameState.LOADING;
        
        // Game objects
        this.player = null;
        this.items = [];
        this.bonusTexts = [];
        
        // Game stats
        this.score = 0;
        this.life = 3;
        this.level = 1;
        this.comboCount = 0;
        this.comboMode = false;
        this.comboEndTime = 0;
        this.dizzyMode = false;
        this.dizzyEndTime = 0;
        this.pineconeHits = [];
        
        // Energy system
        this.energy = 0;
        this.slowTimeActive = false;
        this.slowTimeEndTime = 0;
        this.shieldActive = false;
        
        // Timing
        this.lastSpawnTime = 0;
        this.spawnDelay = 1000;
        this.lastFrameTime = performance.now();
        this.fps = 60;
        this.frameCount = 0;
        this.fpsUpdateTime = 0;
        
        // Resources
        this.resources = {
            background: null,
            character: null,
            berry: null,
            pinecone: null,
            collectSound: null,
            hitSound: null
        };
        
        // Audio paths
        this.audioPaths = {
            collectSound: 'sounds/collect.mp3',
            hitSound: 'sounds/hit.mp3'
        };
        
        // Object pools
        this.berryPool = [];
        this.pineconePool = [];
        
        // Input
        this.keys = {};
        this.touchControls = {
            left: false,
            right: false,
            up: false,
            down: false
        };
        
        // Game timing
        this.gameStartTime = 0;
        this.berryRushActive = false;
        this.berryRushEndTime = 0;
        
        // Debug
        this.debugMode = false;
        this.collisionCount = 0;
        
        // High score - clear any old data
        const storedHighScore = localStorage.getItem('berryCatchHighScore');
        this.highScore = storedHighScore ? parseInt(storedHighScore) : 0;
        // Clear if it's 50 (likely old bug)
        if (this.highScore === 50) {
            localStorage.removeItem('berryCatchHighScore');
            this.highScore = 0;
        }
        
        this.init();
    }
    
    // Initialize game
    init() {
        this.setupEventListeners();
        this.loadResources();
    }
    
    // Setup event listeners
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            if (e.key === 'd' || e.key === 'D') {
                this.debugMode = !this.debugMode;
            }
            
            if (e.key === 'p' || e.key === 'P') {
                if (this.state === GameState.PLAYING) {
                    this.pauseGame();
                } else if (this.state === GameState.PAUSED) {
                    this.resumeGame();
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Mobile touch controls
        const leftBtn = document.getElementById('leftBtn');
        const rightBtn = document.getElementById('rightBtn');
        const upBtn = document.getElementById('upBtn');
        const downBtn = document.getElementById('downBtn');
        
        if (leftBtn) {
            leftBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchControls.left = true;
            });
            leftBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.touchControls.left = false;
            });
        }
        
        if (rightBtn) {
            rightBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchControls.right = true;
            });
            rightBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.touchControls.right = false;
            });
        }
        
        if (upBtn) {
            upBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchControls.up = true;
            });
            upBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.touchControls.up = false;
            });
        }
        
        if (downBtn) {
            downBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.touchControls.down = true;
            });
            downBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.touchControls.down = false;
            });
        }
        
        // Button events
        document.getElementById('startButton').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restartButton').addEventListener('click', () => {
            this.restartGame();
        });
        
        // Check for mobile
        if (window.innerWidth < 768) {
            document.getElementById('mobileControls').classList.remove('hidden');
        }
    }
    
    // Load all resources
    async loadResources() {
        const resources = [
            { name: 'background', path: 'images/background.jpg', type: 'image' },
            { name: 'character', path: 'images/character.png', type: 'image' },
            { name: 'berry', path: 'images/berry.png', type: 'image' },
            { name: 'pinecone', path: 'images/pinecone.png', type: 'image' },
            { name: 'collectSound', path: 'sounds/collect.mp3', type: 'audio' },
            { name: 'hitSound', path: 'sounds/hit.mp3', type: 'audio' }
        ];
        
        let loaded = 0;
        const total = resources.length;
        
        const loadPromises = resources.map(resource => {
            return new Promise((resolve, reject) => {
                if (resource.type === 'image') {
                    const img = new Image();
                    img.onload = () => {
                        this.resources[resource.name] = img;
                        loaded++;
                        this.updateLoadingProgress(loaded, total);
                        resolve();
                    };
                    img.onerror = reject;
                    img.src = resource.path;
                } else if (resource.type === 'audio') {
                    const audio = new Audio();
                    audio.oncanplaythrough = () => {
                        this.resources[resource.name] = audio;
                        loaded++;
                        this.updateLoadingProgress(loaded, total);
                        resolve();
                    };
                    audio.onerror = reject;
                    audio.src = resource.path;
                    audio.load();
                }
            });
        });
        
        try {
            await Promise.all(loadPromises);
            this.showStartScreen();
        } catch (error) {
            console.error('Error loading resources:', error);
            document.getElementById('loadingText').textContent = 'Loading failed, please refresh';
        }
    }
    
    // Update loading progress
    updateLoadingProgress(loaded, total) {
        const progress = (loaded / total) * 100;
        document.getElementById('progressBar').style.width = progress + '%';
        document.getElementById('loadingText').textContent = `Loading... ${loaded}/${total}`;
    }
    
    // Show start screen
    showStartScreen() {
        document.getElementById('loadingScreen').classList.add('hidden');
        document.getElementById('startScreen').classList.remove('hidden');
        document.getElementById('highScoreDisplay').textContent = this.highScore;
        this.state = GameState.START;
    }
    
    // Start game
    startGame() {
        document.getElementById('startScreen').classList.add('hidden');
        document.getElementById('gameScreen').classList.remove('hidden');
        
        // Reset game state
        this.score = 0;
        this.life = 3;
        this.level = 1;
        this.comboCount = 0;
        this.comboMode = false;
        this.dizzyMode = false;
        this.items = [];
        this.bonusTexts = [];
        this.pineconeHits = [];
        this.collisionCount = 0;
        this.lastSpawnTime = performance.now();
        this.spawnDelay = CONFIG.spawnInterval.min + 
            Math.random() * (CONFIG.spawnInterval.max - CONFIG.spawnInterval.min);
        this.gameStartTime = performance.now();
        this.berryRushActive = false;
        this.berryRushEndTime = 0;
        
        // Reset energy system
        this.energy = 0;
        this.slowTimeActive = false;
        this.slowTimeEndTime = 0;
        this.shieldActive = false;
        
        // Create player
        this.player = {
            x: CONFIG.player.startX,
            y: CONFIG.player.startY,
            width: CONFIG.player.width,
            height: CONFIG.player.height,
            speed: CONFIG.player.speed,
            rotation: 0
        };
        
        this.state = GameState.PLAYING;
        this.updateUI();
        this.gameLoop();
    }
    
    // Pause game
    pauseGame() {
        this.state = GameState.PAUSED;
        document.getElementById('pauseOverlay').classList.remove('hidden');
    }
    
    // Resume game
    resumeGame() {
        this.state = GameState.PLAYING;
        document.getElementById('pauseOverlay').classList.add('hidden');
        this.lastFrameTime = performance.now();
        this.gameLoop();
    }
    
    // Restart game
    restartGame() {
        document.getElementById('gameOverScreen').classList.add('hidden');
        this.startGame();
    }
    
    // Game over
    gameOver() {
        this.state = GameState.GAME_OVER;
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('berryCatchHighScore', this.highScore.toString());
            document.getElementById('newHighScore').textContent = this.highScore + ' (New Record!)';
        } else {
            document.getElementById('newHighScore').textContent = this.highScore;
        }
        
        // Update stats
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('totalBerries').textContent = this.score;
        document.getElementById('finalLevel').textContent = this.level;
        
        // Show game over screen
        document.getElementById('gameScreen').classList.add('hidden');
        document.getElementById('gameOverScreen').classList.remove('hidden');
    }
    
    // Main game loop
    gameLoop() {
        if (this.state !== GameState.PLAYING && this.state !== GameState.PAUSED) {
            return;
        }
        
        if (this.state === GameState.PAUSED) {
            requestAnimationFrame(() => this.gameLoop());
            return;
        }
        
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;
        
        // Update FPS
        this.frameCount++;
        if (currentTime - this.fpsUpdateTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = currentTime;
        }
        
        // Update game
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    // Update game logic
    update(deltaTime) {
        // Update player
        this.updatePlayer();
        
        // Spawn items
        this.spawnItems();
        
        // Update items
        this.updateItems();
        
        // Check collisions
        this.checkCollisions();
        
        // Update combo mode
        this.updateComboMode();
        
        // Update dizzy mode
        this.updateDizzyMode();
        
        // Update slow time mode
        this.updateSlowTimeMode();
        
        // Update difficulty
        this.updateDifficulty();
        
        // Update bonus texts
        this.updateBonusTexts();
        
        // Clean up off-screen items
        this.cleanupItems();
        
        // Check game over
        if (this.life <= 0) {
            this.gameOver();
        }
    }
    
    // Update player
    updatePlayer() {
        let moveSpeed = this.player.speed;
        
        // Reduce speed in dizzy mode
        if (this.dizzyMode) {
            moveSpeed *= CONFIG.dizzy.speedReduction;
        }
        
        // Handle input - horizontal movement
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A'] || this.touchControls.left) {
            this.player.x -= moveSpeed;
        }
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D'] || this.touchControls.right) {
            this.player.x += moveSpeed;
        }
        
        // Handle input - vertical movement
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W'] || this.touchControls.up) {
            this.player.y -= moveSpeed;
        }
        if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S'] || this.touchControls.down) {
            this.player.y += moveSpeed;
        }
        
        // Keep player in bounds - X axis
        this.player.x = Math.max(this.player.width / 2, 
            Math.min(CONFIG.canvas.width - this.player.width / 2, this.player.x));
        
        // Keep player in bounds - Y axis
        this.player.y = Math.max(this.player.height / 2, 
            Math.min(CONFIG.canvas.height - this.player.height / 2, this.player.y));
        
        // Rotate player during combo
        if (this.comboMode) {
            this.player.rotation += 0.1;
        } else {
            this.player.rotation = 0;
        }
    }
    
    // Spawn items
    spawnItems() {
        const currentTime = performance.now();
        const gameTime = currentTime - this.gameStartTime;
        
        // Check for berry rush (30 seconds after game start)
        if (!this.berryRushActive && gameTime >= CONFIG.berryRush.triggerTime) {
            this.berryRushActive = true;
            this.berryRushEndTime = currentTime + CONFIG.berryRush.duration;
        }
        
        // End berry rush
        if (this.berryRushActive && currentTime >= this.berryRushEndTime) {
            this.berryRushActive = false;
        }
        
        // Calculate spawn delay
        let spawnDelay = this.spawnDelay;
        let pineconeChance = 0.3 + (this.level - 1) * CONFIG.difficulty.pineconeIncrease;
        
        // During berry rush, much faster spawning and more berries
        if (this.berryRushActive) {
            spawnDelay = CONFIG.berryRush.spawnInterval;
            pineconeChance = 0.1; // Only 10% pinecone chance during rush
        }
        
        if (currentTime - this.lastSpawnTime >= spawnDelay && this.items.length < CONFIG.maxItems) {
            const rand = Math.random();
            
            // Determine item type
            if (rand < pineconeChance) {
                this.spawnPinecone();
            } else {
                this.spawnBerry();
            }
            
            this.lastSpawnTime = currentTime;
            
            // Update spawn delay for next spawn
            if (!this.berryRushActive) {
                this.spawnDelay = CONFIG.spawnInterval.min + 
                    Math.random() * (CONFIG.spawnInterval.max - CONFIG.spawnInterval.min);
            }
        }
    }
    
    // Spawn berry
    spawnBerry() {
        const isGolden = Math.random() < CONFIG.berry.goldenProbability;
        const isFast = Math.random() > CONFIG.berry.slowProbability;
        
        const berry = {
            type: isGolden ? 'goldenBerry' : 'berry',
            x: Math.random() * (CONFIG.canvas.width - CONFIG.berry.width) + CONFIG.berry.width / 2,
            y: -40,
            width: CONFIG.berry.width,
            height: CONFIG.berry.height,
            speed: isFast ? CONFIG.berry.fastSpeed : CONFIG.berry.baseSpeed,
            isFast: isFast,
            isGolden: isGolden
        };
        
        // Apply level speed multiplier
        berry.speed *= (1 + (this.level - 1) * CONFIG.difficulty.speedIncrease);
        
        this.items.push(berry);
    }
    
    // Spawn pinecone
    spawnPinecone() {
        const isFast = Math.random() > CONFIG.pinecone.slowProbability;
        
        const pinecone = {
            type: 'pinecone',
            x: Math.random() * (CONFIG.canvas.width - CONFIG.berry.width) + CONFIG.berry.width / 2,
            y: -40,
            width: CONFIG.pinecone.width,
            height: CONFIG.pinecone.height,
            speed: isFast ? CONFIG.pinecone.fastSpeed : CONFIG.pinecone.baseSpeed,
            isFast: isFast
        };
        
        // Apply level speed multiplier
        pinecone.speed *= (1 + (this.level - 1) * CONFIG.difficulty.speedIncrease);
        
        // Level 5: Tracking effect
        if (this.level >= 5) {
            pinecone.tracking = true;
        }
        
        this.items.push(pinecone);
    }
    
    // Update items
    updateItems() {
        // Apply slow time effect
        const speedMultiplier = this.slowTimeActive ? CONFIG.energy.slowTimeSpeedReduction : 1;
        
        for (let item of this.items) {
            let itemSpeed = item.speed;
            
            // Apply slow time to pinecones only
            if (item.type === 'pinecone' && this.slowTimeActive) {
                itemSpeed *= speedMultiplier;
            }
            
            item.y += itemSpeed;
            
            // Level 5: Pinecone tracking
            if (item.type === 'pinecone' && item.tracking) {
                const dx = this.player.x - item.x;
                item.x += dx * 0.02;
            }
        }
    }
    
    // Check collisions
    checkCollisions() {
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            
            if (this.isColliding(this.player, item)) {
                this.collisionCount++;
                
                if (item.type === 'berry' || item.type === 'goldenBerry') {
                    this.collectBerry(item);
                    this.items.splice(i, 1);
                } else if (item.type === 'pinecone') {
                    this.hitPinecone(item);
                    this.items.splice(i, 1);
                }
            }
        }
    }
    
    // Check collision between two objects
    isColliding(obj1, obj2) {
        return obj1.x - obj1.width / 2 < obj2.x + obj2.width / 2 &&
               obj1.x + obj1.width / 2 > obj2.x - obj2.width / 2 &&
               obj1.y - obj1.height / 2 < obj2.y + obj2.height / 2 &&
               obj1.y + obj1.height / 2 > obj2.y - obj2.height / 2;
    }
    
    // Collect berry
    collectBerry(berry) {
        let points = 1;
        
        // Golden berry bonus
        if (berry.isGolden) {
            points = 5;
            this.removeAllPinecones();
            this.showBonusText(berry.x, berry.y, 'Golden Bonus! +5', '#feca57');
        } else {
            // Combo multiplier
            if (this.comboMode) {
                points *= CONFIG.combo.multiplier;
            }
            
            // Fast berry indicator
            if (berry.isFast) {
                this.showBonusText(berry.x, berry.y, 'Fast Berry +' + points, '#48dbfb');
            }
        }
        
        this.score += points;
        this.comboCount++;
        
        // Add energy
        this.energy = Math.min(CONFIG.energy.maxEnergy, this.energy + CONFIG.energy.berryEnergy);
        
        // Check if energy is full
        if (this.energy >= CONFIG.energy.maxEnergy && !this.slowTimeActive && !this.shieldActive) {
            this.activateEnergyAbility();
        }
        
        // Check for combo mode
        if (this.comboCount >= CONFIG.combo.required) {
            this.activateComboMode();
        }
        
        // Play sound - optimized for smooth playback
        this.playSound('collectSound', 0.9);
        
        this.updateUI();
    }
    
    // Play sound smoothly without interruption
    playSound(soundName, volume = 1.0) {
        // Use the audio path directly to create new Audio object for complete playback
        const audioPath = this.audioPaths[soundName];
        if (!audioPath) return;
        
        // Create new Audio object for each play to ensure complete playback
        const audio = new Audio(audioPath);
        audio.volume = volume;
        audio.play().catch(e => console.log('Audio play failed:', e));
    }
    
    // Hit pinecone
    hitPinecone(pinecone) {
        // Check shield protection
        if (this.shieldActive) {
            this.shieldActive = false;
            this.showBonusText(pinecone.x, pinecone.y, 'Shield Blocked!', '#48dbfb');
            this.playSound('collectSound', 0.5);
            this.updateUI();
            return;
        }
        
        this.life--;
        
        // Record hit time
        this.pineconeHits.push(performance.now());
        
        // Check for dizzy mode
        this.checkDizzyMode();
        
        // Show danger indicator
        if (pinecone.isFast) {
            this.showBonusText(pinecone.x, pinecone.y, 'Danger -1', '#ff6b6b');
        }
        
        // Play sound
        this.playSound('hitSound', 0.5);
        
        this.updateUI();
    }
    
    // Remove all pinecones
    removeAllPinecones() {
        this.items = this.items.filter(item => item.type !== 'pinecone');
    }
    
    // Activate combo mode
    activateComboMode() {
        this.comboMode = true;
        this.comboEndTime = performance.now() + CONFIG.combo.duration;
        this.comboCount = 0;
        document.getElementById('comboDisplay').classList.remove('hidden');
    }
    
    // Update combo mode
    updateComboMode() {
        if (this.comboMode) {
            if (performance.now() >= this.comboEndTime) {
                this.comboMode = false;
                document.getElementById('comboDisplay').classList.add('hidden');
            }
        }
    }
    
    // Check dizzy mode
    checkDizzyMode() {
        const currentTime = performance.now();
        
        // Remove old hits outside time window
        this.pineconeHits = this.pineconeHits.filter(
            time => currentTime - time < CONFIG.dizzy.timeWindow
        );
        
        if (this.pineconeHits.length >= CONFIG.dizzy.threshold) {
            this.activateDizzyMode();
        }
    }
    
    // Activate dizzy mode
    activateDizzyMode() {
        this.dizzyMode = true;
        this.dizzyEndTime = performance.now() + CONFIG.dizzy.duration;
        document.getElementById('dizzyDisplay').classList.remove('hidden');
        document.getElementById('gameScreen').classList.add('dizzy-red-flash');
    }
    
    // Update dizzy mode
    updateDizzyMode() {
        if (this.dizzyMode) {
            if (performance.now() >= this.dizzyEndTime) {
                this.dizzyMode = false;
                document.getElementById('dizzyDisplay').classList.add('hidden');
                document.getElementById('gameScreen').classList.remove('dizzy-red-flash');
            }
        }
    }
    
    // Activate energy ability
    activateEnergyAbility() {
        // Randomly choose between slow time and shield
        const ability = Math.random() < 0.5 ? 'slowTime' : 'shield';
        
        if (ability === 'slowTime') {
            this.slowTimeActive = true;
            this.slowTimeEndTime = performance.now() + CONFIG.energy.slowTimeDuration;
            this.energy = 0;
            this.showBonusText(CONFIG.canvas.width / 2, CONFIG.canvas.height / 2, 'Slow Time!', '#48dbfb');
        } else {
            this.shieldActive = true;
            this.energy = 0;
            this.showBonusText(CONFIG.canvas.width / 2, CONFIG.canvas.height / 2, 'Shield Active!', '#48dbfb');
        }
    }
    
    // Update slow time mode
    updateSlowTimeMode() {
        if (this.slowTimeActive) {
            if (performance.now() >= this.slowTimeEndTime) {
                this.slowTimeActive = false;
            }
        }
    }
    
    // Update difficulty
    updateDifficulty() {
        const newLevel = Math.floor(this.score / CONFIG.difficulty.berriesPerLevel) + 1;
        
        if (newLevel > this.level) {
            this.level = newLevel;
            this.updateUI();
        }
    }
    
    // Update bonus texts
    updateBonusTexts() {
        for (let i = this.bonusTexts.length - 1; i >= 0; i--) {
            const text = this.bonusTexts[i];
            text.y -= 2;
            text.alpha -= 0.02;
            
            if (text.alpha <= 0) {
                this.bonusTexts.splice(i, 1);
            }
        }
    }
    
    // Show bonus text
    showBonusText(x, y, text, color) {
        this.bonusTexts.push({
            x: x,
            y: y,
            text: text,
            color: color,
            alpha: 1
        });
    }
    
    // Cleanup items
    cleanupItems() {
        this.items = this.items.filter(item => item.y < CONFIG.canvas.height + 100);
    }
    
    // Render game
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
        
        // Draw background
        if (this.resources.background) {
            this.ctx.drawImage(this.resources.background, 0, 0, 
                CONFIG.canvas.width, CONFIG.canvas.height);
        }
        
        // Draw title
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Berry Catch', CONFIG.canvas.width / 2, 50);
        
        // Draw items
        for (let item of this.items) {
            this.drawItem(item);
        }
        
        // Draw player
        this.drawPlayer();
        
        // Draw bonus texts
        this.drawBonusTexts();
        
        // Draw debug info
        this.drawDebugInfo();
    }
    
    // Draw item
    drawItem(item) {
        let image = null;
        let filter = '';
        
        if (item.type === 'berry' || item.type === 'goldenBerry') {
            image = this.resources.berry;
            if (item.isGolden) {
                filter = 'hue-rotate(60deg) brightness(120%)';
            } else if (item.isFast) {
                filter = 'brightness(150%)';
            }
        } else if (item.type === 'pinecone') {
            image = this.resources.pinecone;
            if (item.isFast) {
                filter = 'brightness(80%)';
            }
        }
        
        if (image) {
            this.ctx.save();
            
            // Apply filter using composite operation (simplified)
            if (item.isFast && item.type === 'berry') {
                this.ctx.globalCompositeOperation = 'lighter';
            }
            
            this.ctx.drawImage(image, 
                item.x - item.width / 2, 
                item.y - item.height / 2,
                item.width, 
                item.height
            );
            
            this.ctx.restore();
            
            // Draw speed icons
            if (item.isFast) {
                this.ctx.fillStyle = item.type === 'berry' ? '#48dbfb' : '#ff6b6b';
                this.ctx.font = '20px Arial';
                this.ctx.textAlign = 'center';
                const icon = item.type === 'berry' ? '⚡' : '⚠️';
                this.ctx.fillText(icon, item.x, item.y - item.height / 2 - 10);
            }
        }
    }
    
    // Draw player
    drawPlayer() {
        if (this.resources.character) {
            this.ctx.save();
            this.ctx.translate(this.player.x, this.player.y);
            this.ctx.rotate(this.player.rotation);
            this.ctx.drawImage(this.resources.character,
                -this.player.width / 2,
                -this.player.height / 2,
                this.player.width,
                this.player.height
            );
            this.ctx.restore();
        }
    }
    
    // Draw bonus texts
    drawBonusTexts() {
        for (let text of this.bonusTexts) {
            this.ctx.save();
            this.ctx.globalAlpha = text.alpha;
            this.ctx.fillStyle = text.color;
            this.ctx.font = 'bold 24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(text.text, text.x, text.y);
            this.ctx.restore();
        }
    }
    
    // Draw debug info
    drawDebugInfo() {
        if (this.debugMode) {
            document.getElementById('fpsDisplay').textContent = this.fps;
            document.getElementById('itemsCount').textContent = this.items.length;
            document.getElementById('collisionsCount').textContent = this.collisionCount;
            document.getElementById('debugInfo').classList.remove('hidden');
        } else {
            document.getElementById('debugInfo').classList.add('hidden');
        }
    }
    
    // Update UI
    updateUI() {
        document.getElementById('scoreDisplay').textContent = this.score;
        document.getElementById('lifeDisplay').textContent = this.life;
        document.getElementById('levelDisplay').textContent = this.level;
        
        // Update energy bar
        const energyPercentage = (this.energy / CONFIG.energy.maxEnergy) * 100;
        document.getElementById('energyBarFill').style.width = energyPercentage + '%';
        
        if (this.comboMode) {
            document.getElementById('comboCounter').classList.remove('hidden');
            document.getElementById('comboCount').textContent = 
                Math.ceil((this.comboEndTime - performance.now()) / 1000);
        } else {
            document.getElementById('comboCounter').classList.add('hidden');
        }
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    const game = new BerryCatchGame();
});
