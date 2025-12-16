export class Pokemon {
    constructor(name, defaultHP, isEnemy = false, attacks = [], type = 'normal') {
        this.name = name;
        this.defaultHP = defaultHP;
        this.damageHP = defaultHP;
        this.isEnemy = isEnemy;
        this.id = isEnemy ? 'player2' : 'player1';
        this.attacks = attacks; // Додаємо атаки
        this.type = type; // Додаємо тип покемона
        
        this.elHP = document.getElementById(`health-${this.id}`);
        this.elProgressbar = document.getElementById(`progressbar-${this.id}`);
        this.elName = document.getElementById(`name-${this.id}`);
        this.elSprite = document.getElementById(`sprite-${this.id}`);
        this.elType = document.getElementById(`type-${this.id}`); // Елемент для типу
        
        this.init();
    }
    
    init() {
        if (this.elName) this.elName.textContent = this.name;
        if (this.elType) this.elType.textContent = this.type.toUpperCase();
        this.renderHP();
    }
    
    renderHP() {
        this.renderHPLife();
        this.renderProgressbarHP();
        this.updateProgressbarColor();
    }
    
    renderHPLife() {
        if (this.elHP) {
            this.elHP.textContent = `${this.damageHP} / ${this.defaultHP}`;
        }
    }
    
    renderProgressbarHP() {
        if (this.elProgressbar) {
            const hpPercent = this.damageHP / this.defaultHP * 100;
            this.elProgressbar.style.width = `${hpPercent}%`;
        }
    }
    
    updateProgressbarColor() {
        if (!this.elProgressbar) return;
        
        const hpPercent = this.damageHP / this.defaultHP * 100;
        const classList = this.elProgressbar.classList;
        
        classList.remove('low', 'critical');
        
        if (hpPercent <= 25) {
            classList.add('critical');
        } else if (hpPercent <= 50) {
            classList.add('low');
        }
    }
    
    dealDamage(damage) {
        if (this.damageHP < damage) {
            this.damageHP = 0;
        } else {
            this.damageHP -= damage;
        }
        this.renderHP();
        return this.damageHP;
    }
    
    isAlive() {
        return this.damageHP > 0;
    }
    
    reset() {
        this.damageHP = this.defaultHP;
        this.renderHP();
        return this;
    }
}