import { Pokemon } from './Pokemon.js';
import { logs } from './logs.js';
import { pokemons } from './pokemons.js';

export class Game {
    constructor() {
        // Ініціалізація DOM елементів
        this.$control = document.querySelector('.control');
        this.$logs = document.getElementById('logs');
        this.$logo = document.getElementById('logo-reset');
        
        this.player1 = null;
        this.player2 = null;
        this.isGameActive = false;
        
        this.attackCounters = new Map(); // Для лічильників атак
        this.allPokemons = pokemons; // Всі покемони
        
        this.init();
    }
    
    getRandomPokemon() {
        const randomIndex = Math.floor(Math.random() * this.allPokemons.length);
        return this.allPokemons[randomIndex];
    }
    
    createClickCounter(maxClicks) {
        let count = 0;
        
        return {
            getState: () => ({
                canClick: count < maxClicks,
                remaining: maxClicks - count,
                count: count,
                max: maxClicks
            }),
            increment: () => {
                if (count < maxClicks) {
                    count++;
                    return true;
                }
                return false;
            },
            reset: () => {
                count = 0;
            }
        };
    }
    
    createAttackButton(attack, index) {
        const button = document.createElement('button');
        button.className = 'button';
        button.id = `attack-${index}`;
        button.textContent = `${attack.name} (${attack.maxCount})`;
        
        // Створюємо лічильник для цієї атаки
        const counter = this.createClickCounter(attack.maxCount);
        this.attackCounters.set(attack.name, counter);
        
        button.addEventListener('click', () => {
            this.handleAttack(attack, counter);
        });
        
        return button;
    }
    
    updateAttackButton(button, attack, counter) {
        const state = counter.getState();
        button.textContent = `${attack.name} (${state.remaining})`;
        
        button.disabled = !state.canClick;
        button.classList.remove('warning', 'critical', 'disabled-state');
        
        if (!state.canClick) {
            button.classList.add('disabled-state');
        } else if (state.remaining <= 2) {
            button.classList.add('critical');
        } else if (state.remaining <= Math.ceil(attack.maxCount / 2)) {
            button.classList.add('warning');
        }
    }
    
    init() {
        console.log('🚀 Ініціалізація гри...');
        
        // Отримуємо випадкових покемонів
        let pokemon1Data = this.getRandomPokemon();
        let pokemon2Data = this.getRandomPokemon();
        
        // Переконуємося, що покемони різні
        while (pokemon1Data.name === pokemon2Data.name) {
            pokemon2Data = this.getRandomPokemon();
        }
        
        // Створюємо покемонів
        this.player1 = new Pokemon(pokemon1Data.name, pokemon1Data.hp, false, pokemon1Data.attacks);
        this.player2 = new Pokemon(pokemon2Data.name, pokemon2Data.hp, true, pokemon2Data.attacks);
        
        // Оновлюємо зображення покемонів
        this.updatePokemonSprites(pokemon1Data.img, pokemon2Data.img);
        
        this.isGameActive = true;
        
        // Створюємо кнопки атак
        this.createAttackButtons();
        
        // Додаємо обробник для рестарту
        if (this.$logo) {
            this.$logo.addEventListener('click', () => {
                console.log('🔄 Рестарт гри...');
                this.restartGame();
            });
        }
        
        // Очищаємо логи
        this.clearLogs();
        this.addLog('🎮 Гра розпочата! Хай переможе найсильніший!');
        this.addLog(`🎲 Випали покемони: ${this.player1.name} vs ${this.player2.name}`);
        
        console.log('✅ Гра успішно ініціалізована!');
        console.log('📊 Атаки', this.player1.name, ':', this.player1.attacks);
        console.log('📊 Атаки', this.player2.name, ':', this.player2.attacks);
    }
    
    updatePokemonSprites(player1Img, player2Img) {
        const sprite1 = document.getElementById('sprite-player1');
        const sprite2 = document.getElementById('sprite-player2');
        
        if (sprite1) sprite1.src = player1Img;
        if (sprite2) sprite2.src = player2Img;
    }
    
    createAttackButtons() {
        // Очищаємо контейнер кнопок
        this.$control.innerHTML = '';
        
        // Створюємо кнопки для кожної атаки
        this.player1.attacks.forEach((attack, index) => {
            const button = this.createAttackButton(attack, index);
            this.$control.appendChild(button);
        });
        
        // Додаємо інформаційний блок
        const infoDiv = document.createElement('div');
        infoDiv.className = 'click-indicator';
        infoDiv.id = 'attack-info';
        this.$control.appendChild(infoDiv);
    }
    
    updateAttackButtons() {
        this.player1.attacks.forEach((attack, index) => {
            const button = document.getElementById(`attack-${index}`);
            const counter = this.attackCounters.get(attack.name);
            
            if (button && counter) {
                this.updateAttackButton(button, attack, counter);
            }
        });
        
        // Оновлюємо інформацію
        this.updateAttackInfo();
    }
    
    updateAttackInfo() {
        const infoDiv = document.getElementById('attack-info');
        if (!infoDiv) return;
        
        let infoHTML = '';
        this.player1.attacks.forEach(attack => {
            const counter = this.attackCounters.get(attack.name);
            if (counter) {
                const state = counter.getState();
                infoHTML += `<p>${attack.name}: ${state.remaining} / ${state.max}</p>`;
            }
        });
        
        infoDiv.innerHTML = infoHTML;
    }
    
    handleAttack(attack, counter) {
        if (!this.isGameActive) {
            console.warn('Гра не активна!');
            return;
        }
        
        const state = counter.getState();
        if (!state.canClick) {
            console.log(`Ліміт ${attack.name} вичерпано!`);
            return;
        }
        
        const clicked = counter.increment();
        if (clicked) {
            console.log(`⚡ ${this.player1.name} використав: ${attack.name}`);
            
            // Оновлюємо кнопки
            this.updateAttackButtons();
            
            // Генеруємо шкоду
            const playerDamage = this.random(5, 15);
            const enemyDamage = this.random(attack.minDamage, attack.maxDamage);
            
            // Завдаємо шкоди
            this.player1.dealDamage(playerDamage);
            this.player2.dealDamage(enemyDamage);
            
            // Генеруємо логи
            const log1 = this.generateLog(this.player2, this.player1, playerDamage);
            const log2 = this.generateLog(this.player1, this.player2, enemyDamage);
            
            this.addLog(log1, 'player2-log');
            this.addLog(log2, 'player1-log');
            
            // Анімація атаки
            this.animateAttack();
            
            // Перевіряємо переможця
            this.checkWinner();
        }
    }
    
    animateAttack() {
        const sprite1 = document.getElementById('sprite-player1');
        const sprite2 = document.getElementById('sprite-player2');
        
        if (sprite1) {
            sprite1.classList.add('attacking');
            setTimeout(() => sprite1.classList.remove('attacking'), 500);
        }
        
        if (sprite2) {
            sprite2.classList.add('attacking');
            setTimeout(() => sprite2.classList.remove('attacking'), 500);
        }
    }
    
    generateLog(attacker, defender, damage) {
        const randomIndex = Math.floor(Math.random() * logs.length);
        let log = logs[randomIndex];
        
        log = log.replace('[ПЕРСОНАЖ №1]', attacker.name);
        log = log.replace('[ПЕРСОНАЖ №2]', defender.name);
        log += ` (Шкода: ${damage}, Залишилось HP: ${defender.damageHP})`;
        
        return log;
    }
    
    addLog(message, className = '') {
        if (!this.$logs) return;
        
        const p = document.createElement('p');
        p.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        
        if (className) {
            p.className = className;
        }
        
        p.style.animation = 'slideIn 0.3s ease';
        
        const header = this.$logs.querySelector('.logs-header');
        if (header) {
            this.$logs.insertBefore(p, header.nextSibling);
        } else {
            this.$logs.appendChild(p);
        }
        
        // Обмежуємо кількість записів
        const allLogs = this.$logs.querySelectorAll('p');
        if (allLogs.length > 20) {
            allLogs[allLogs.length - 1].remove();
        }
    }
    
    clearLogs() {
        if (this.$logs) {
            this.$logs.innerHTML = '<div class="logs-header">Журнал бою</div>';
        }
    }
    
    checkWinner() {
        if (!this.player1.isAlive() && !this.player2.isAlive()) {
            this.endGame('🤝 Нічия! Обидва покемони вибули з бою.');
        } else if (!this.player1.isAlive()) {
            this.endGame(`😭 ${this.player1.name} програв бій! ${this.player2.name} перемагає!`);
        } else if (!this.player2.isAlive()) {
            this.endGame(`🎉 ${this.player2.name} програв бій! ${this.player1.name} перемагає!`);
        }
    }
    
    endGame(message) {
        this.isGameActive = false;
        
        // Блокуємо всі кнопки
        this.player1.attacks.forEach((attack, index) => {
            const button = document.getElementById(`attack-${index}`);
            if (button) {
                button.disabled = true;
                button.classList.add('disabled-state');
            }
        });
        
        // Показуємо повідомлення
        setTimeout(() => {
            alert(message);
            this.addLog(`🏁 ${message}`);
        }, 300);
    }
    
    restartGame() {
        console.log('🔄 Перезапуск гри...');
        
        // Отримуємо нових випадкових покемонів
        let pokemon1Data = this.getRandomPokemon();
        let pokemon2Data = this.getRandomPokemon();
        
        while (pokemon1Data.name === pokemon2Data.name) {
            pokemon2Data = this.getRandomPokemon();
        }
        
        // Оновлюємо покемонів
        this.player1 = new Pokemon(pokemon1Data.name, pokemon1Data.hp, false, pokemon1Data.attacks);
        this.player2 = new Pokemon(pokemon2Data.name, pokemon2Data.hp, true, pokemon2Data.attacks);
        
        // Оновлюємо зображення
        this.updatePokemonSprites(pokemon1Data.img, pokemon2Data.img);
        
        // Скидаємо всі лічильники
        this.attackCounters.clear();
        
        // Створюємо нові кнопки
        this.createAttackButtons();
        
        // Очищаємо логи
        this.clearLogs();
        
        // Відновлюємо гру
        this.isGameActive = true;
        
        this.addLog('🔄 Гра перезапущена! Новий бій!');
        this.addLog(`🎲 Випали покемони: ${this.player1.name} vs ${this.player2.name}`);
    }
    
    random(min, max) {
        return Math.ceil(Math.random() * (max - min) + min);
    }
}