// Основной JavaScript для веб-панели

document.addEventListener('DOMContentLoaded', function() {
    // Авто-скрытие уведомлений через 5 секунд
    const flashMessages = document.querySelectorAll('.flash-message');
    flashMessages.forEach(msg => {
        setTimeout(() => {
            msg.style.opacity = '0';
            msg.style.transition = 'opacity 0.5s';
            setTimeout(() => msg.remove(), 500);
        }, 5000);
    });

    // Подтверждение удаления заданий
    const deleteForms = document.querySelectorAll('form[onsubmit*="confirm"]');
    deleteForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!confirm('Вы уверены, что хотите удалить это задание?')) {
                e.preventDefault();
            }
        });
    });

    // Валидация форм
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredFields = form.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = '#dc3545';
                } else {
                    field.style.borderColor = '#eee';
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                alert('Пожалуйста, заполните все обязательные поля');
            }
        });
    });

    // Обновление статистики в реальном времени (каждые 30 секунд)
    setInterval(async () => {
        try {
            const response = await fetch('/api/stats');
            const stats = await response.json();
            
            // Можно добавить обновление счетчиков без перезагрузки
            console.log('Статистика обновлена:', stats);
        } catch (error) {
            console.error('Ошибка обновления статистики:', error);
        }
    }, 30000);
});

// Функция для быстрого создания задания через модальное окно
function quickCreateTask() {
    const title = prompt('Название задания:');
    if (!title) return;
    
    const reward = prompt('Вознаграждение (руб):');
    if (!reward) return;
    
    fetch('/api/tasks/create', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            title: title,
            description: '',
            reward: parseFloat(reward)
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Задание создано!');
            location.reload();
        } else {
            alert('Ошибка: ' + data.error);
        }
    })
    .catch(error => {
        alert('Ошибка при создании задания');
    });
}
