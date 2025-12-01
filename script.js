// Ініціалізація при завантаженні сторінки
document.addEventListener('DOMContentLoaded', function() {
    // Встановлення поточної дати за замовчуванням
    const currentDateInput = document.getElementById('currentDate');
    const today = new Date();
    currentDateInput.value = formatDateForInput(today);
    
    // Обробка відправки форми
    const form = document.getElementById('paymentForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        calculatePaymentSchedule();
    });
});

/**
 * Форматування дати для input type="date" (YYYY-MM-DD)
 */
function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Форматування дати для відображення (DD.MM.YYYY)
 */
function formatDateForDisplay(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${day}.${month}.${year}`;
}

/**
 * Отримання останнього дня місяця
 */
function getLastDayOfMonth(year, month) {
    // month: 0-11 (0 = січень, 11 = грудень)
    return new Date(year, month + 1, 0).getDate();
}

/**
 * Отримання дати списання для конкретного місяця
 */
function getDeductionDate(year, month, deductionDay) {
    if (deductionDay === 'last') {
        const lastDay = getLastDayOfMonth(year, month);
        return new Date(year, month, lastDay);
    } else {
        const day = parseInt(deductionDay);
        const lastDay = getLastDayOfMonth(year, month);
        // Якщо обраний день більший за кількість днів у місяці, беремо останній день
        const actualDay = Math.min(day, lastDay);
        return new Date(year, month, actualDay);
    }
}

/**
 * Головна функція розрахунку розкладу платежів
 */
function calculatePaymentSchedule() {
    // Приховуємо попередні результати та помилки
    hideResult();
    hideError();
    
    try {
        // Отримання даних з форми
        const currentBalance = parseFloat(document.getElementById('currentBalance').value);
        const currentDateStr = document.getElementById('currentDate').value;
        const monthlyTariff = parseFloat(document.getElementById('monthlyTariff').value);
        const deductionDay = document.getElementById('deductionDay').value;
        
        // Валідація вхідних даних
        if (isNaN(currentBalance) || currentBalance < 0) {
            showError('Поточна сума на рахунку повинна бути невід\'ємним числом');
            return;
        }
        
        if (!currentDateStr) {
            showError('Будь ласка, вкажіть поточну дату');
            return;
        }
        
        if (isNaN(monthlyTariff) || monthlyTariff <= 0) {
            showError('Місячний тариф повинен бути додатнім числом');
            return;
        }
        
        // Перетворення поточної дати
        const currentDate = new Date(currentDateStr + 'T00:00:00');
        
        // Розрахунок
        let balance = currentBalance;
        let checkDate = new Date(currentDate);
        let monthsPaid = 0;
        
        // Визначаємо наступну дату списання після поточної дати
        let nextDeductionDate = getDeductionDate(
            checkDate.getFullYear(), 
            checkDate.getMonth(), 
            deductionDay
        );
        
        // Якщо дата списання в поточному місяці вже пройшла, переходимо до наступного місяця
        if (nextDeductionDate <= currentDate) {
            checkDate.setMonth(checkDate.getMonth() + 1);
            nextDeductionDate = getDeductionDate(
                checkDate.getFullYear(), 
                checkDate.getMonth(), 
                deductionDay
            );
        }
        
        // Симулюємо списання коштів місяць за місяцем
        while (balance >= monthlyTariff) {
            balance -= monthlyTariff;
            monthsPaid++;
            
            // Переходимо до наступного місяця
            checkDate = new Date(nextDeductionDate);
            checkDate.setMonth(checkDate.getMonth() + 1);
            nextDeductionDate = getDeductionDate(
                checkDate.getFullYear(), 
                checkDate.getMonth(), 
                deductionDay
            );
        }
        
        // Результат - дата, до якої потрібно поповнити рахунок
        const paymentDueDate = nextDeductionDate;
        
        // Відображення результату
        showResult({
            dueDate: paymentDueDate,
            balance: currentBalance,
            tariff: monthlyTariff,
            months: monthsPaid,
            minAmount: monthlyTariff
        });
        
    } catch (error) {
        showError('Помилка при розрахунку: ' + error.message);
        console.error('Calculation error:', error);
    }
}

/**
 * Відображення результату
 */
function showResult(data) {
    const resultContainer = document.getElementById('resultContainer');
    const resultDate = document.getElementById('resultDate');
    const detailBalance = document.getElementById('detailBalance');
    const detailTariff = document.getElementById('detailTariff');
    const detailMonths = document.getElementById('detailMonths');
    const detailMinAmount = document.getElementById('detailMinAmount');
    
    // Форматування дати
    resultDate.textContent = formatDateForDisplay(data.dueDate);
    
    // Заповнення деталей
    detailBalance.textContent = data.balance.toFixed(2) + ' грн';
    detailTariff.textContent = data.tariff.toFixed(2) + ' грн';
    detailMonths.textContent = data.months + ' міс.';
    detailMinAmount.textContent = data.minAmount.toFixed(2) + ' грн';
    
    // Показуємо контейнер з результатом
    resultContainer.classList.add('show');
    
    // Плавна прокрутка до результату
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Приховування результату
 */
function hideResult() {
    const resultContainer = document.getElementById('resultContainer');
    resultContainer.classList.remove('show');
}

/**
 * Відображення помилки
 */
function showError(message) {
    const errorContainer = document.getElementById('errorContainer');
    const errorMessage = document.getElementById('errorMessage');
    
    errorMessage.textContent = message;
    errorContainer.classList.add('show');
    
    // Плавна прокрутка до помилки
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Автоматично приховати помилку через 5 секунд
    setTimeout(() => {
        hideError();
    }, 5000);
}

/**
 * Приховування помилки
 */
function hideError() {
    const errorContainer = document.getElementById('errorContainer');
    errorContainer.classList.remove('show');
}

/**
 * Додаткова функція для тестування
 * Можна викликати в консолі браузера для перевірки роботи
 */
function testCalculation() {
    console.log('=== Тест розрахунку розкладу платежів ===');
    
    // Тестові дані з прикладу в завданні
    const testData = {
        currentBalance: 655,
        currentDate: '2025-10-23',
        monthlyTariff: 300,
        deductionDay: '1'
    };
    
    console.log('Вхідні дані:', testData);
    
    // Заповнюємо форму тестовими даними
    document.getElementById('currentBalance').value = testData.currentBalance;
    document.getElementById('currentDate').value = testData.currentDate;
    document.getElementById('monthlyTariff').value = testData.monthlyTariff;
    document.getElementById('deductionDay').value = testData.deductionDay;
    
    // Виконуємо розрахунок
    calculatePaymentSchedule();
    
    console.log('Очікуваний результат: 2026.01.01');
}

// Експорт функції для тестування (опціонально)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculatePaymentSchedule,
        formatDateForDisplay,
        getDeductionDate,
        testCalculation
    };
}
