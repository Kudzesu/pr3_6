import { Game } from './game.js';

// Ініціалізація гри при повному завантаженні DOM
document.addEventListener('DOMContentLoaded', () => {
    try {
        const game = new Game();
        
        // Для дебагу в консолі
        window.pokemonGame = game;
        
        console.log('🎮 Гра "Бій покемонів" успішно завантажена!');
        console.log('ℹ️  Використання:');
        console.log('   • Натисніть на логотип Pokemon для рестарту гри');
        console.log('   • Кожна атака має обмежену кількість використань');
        console.log('   • Для дебагу: використовуйте window.pokemonGame');
        
    } catch (error) {
        console.error('❌ Помилка при завантаженні гри:', error);
        alert('Помилка при завантаженні гри. Перевірте консоль для деталей.');
    }
});