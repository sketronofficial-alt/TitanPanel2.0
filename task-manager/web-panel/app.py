#!/usr/bin/env python3
"""
Flask веб-приложение для владельца бизнеса.
Управление задачами и работниками через удобный веб-интерфейс.
"""

from flask import Flask, render_template, request, jsonify, redirect, url_for, flash
import sys
import os

# Добавляем родительскую директорию в путь для импорта TaskManager
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from task_manager import TaskManager

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-in-production'

# Глобальный экземпляр менеджера задач
manager = TaskManager()


@app.route('/')
def index():
    """Главная страница с обзором"""
    all_tasks = manager.list_all_tasks()
    workers = manager.workers
    
    stats = {
        'total_tasks': len(all_tasks),
        'available_tasks': len([t for t in all_tasks if t.status == 'available']),
        'assigned_tasks': len([t for t in all_tasks if t.status == 'assigned']),
        'completed_tasks': len([t for t in all_tasks if t.status == 'completed']),
        'total_workers': len(workers)
    }
    
    return render_template('index.html', stats=stats, workers=workers, tasks=all_tasks)


@app.route('/tasks')
def tasks():
    """Страница всех заданий"""
    all_tasks = manager.list_all_tasks()
    status_filter = request.args.get('status', 'all')
    
    if status_filter != 'all':
        filtered_tasks = [t for t in all_tasks if t.status == status_filter]
    else:
        filtered_tasks = all_tasks
    
    return render_template('tasks.html', tasks=filtered_tasks, current_filter=status_filter)


@app.route('/workers')
def workers():
    """Страница работников"""
    workers_list = manager.workers
    
    # Собираем статистику по каждому работнику
    workers_stats = []
    for worker in workers_list:
        worker_tasks = manager.get_worker_tasks(worker)
        completed = len([t for t in manager.tasks.values() 
                        if t.assigned_to == worker and t.status == 'completed'])
        workers_stats.append({
            'name': worker,
            'active_tasks': len(worker_tasks),
            'completed_tasks': completed
        })
    
    return render_template('workers.html', workers=workers_stats)


@app.route('/api/workers/add', methods=['POST'])
def add_worker_api():
    """API для добавления работника"""
    data = request.get_json() or request.form
    name = data.get('name', '').strip()
    
    if not name:
        if request.is_json:
            return jsonify({'success': False, 'error': 'Имя не может быть пустым'}), 400
        flash('Имя не может быть пустым', 'error')
        return redirect(url_for('workers'))
    
    if manager.add_worker(name):
        if request.is_json:
            return jsonify({'success': True, 'message': f'Работник {name} добавлен'})
        flash(f'Работник {name} успешно добавлен', 'success')
        return redirect(url_for('workers'))
    else:
        if request.is_json:
            return jsonify({'success': False, 'error': 'Работник уже существует'}), 400
        flash(f'Работник {name} уже существует', 'error')
        return redirect(url_for('workers'))


@app.route('/api/tasks/create', methods=['POST'])
def create_task_api():
    """API для создания задания"""
    data = request.get_json() or request.form
    
    title = data.get('title', '').strip()
    description = data.get('description', '').strip()
    assign_to = data.get('assign_to', '').strip() or None
    reward = data.get('reward', 0)
    
    if not title:
        if request.is_json:
            return jsonify({'success': False, 'error': 'Название обязательно'}), 400
        flash('Название задания обязательно', 'error')
        return redirect(url_for('tasks'))
    
    try:
        reward = float(reward)
    except (ValueError, TypeError):
        if request.is_json:
            return jsonify({'success': False, 'error': 'Неверный формат вознаграждения'}), 400
        flash('Неверный формат вознаграждения', 'error')
        return redirect(url_for('tasks'))
    
    task = manager.create_task(title, description, reward, assign_to)
    
    if request.is_json:
        return jsonify({
            'success': True, 
            'message': f'Задание #{task.task_id} создано',
            'task': task.to_dict()
        })
    
    flash(f'Задание #{task.task_id} успешно создано', 'success')
    return redirect(url_for('tasks'))


@app.route('/api/tasks/<int:task_id>/complete', methods=['POST'])
def complete_task_api(task_id):
    """API для завершения задания"""
    data = request.get_json() or {}
    worker_name = data.get('worker_name', '')
    
    if manager.complete_task(task_id, worker_name):
        if request.is_json:
            return jsonify({'success': True, 'message': 'Задание выполнено'})
        flash('Задание отмечено как выполненное', 'success')
    else:
        if request.is_json:
            return jsonify({'success': False, 'error': 'Не удалось завершить задание'}), 400
        flash('Не удалось завершить задание', 'error')
    
    if request.is_json:
        return redirect(url_for('tasks'))
    return redirect(url_for('tasks'))


@app.route('/api/tasks/<int:task_id>/delete', methods=['POST'])
def delete_task_api(task_id):
    """API для удаления задания"""
    if task_id in manager.tasks:
        del manager.tasks[task_id]
        manager.save_data()
        
        if request.is_json:
            return jsonify({'success': True, 'message': 'Задание удалено'})
        flash('Задание удалено', 'success')
    else:
        if request.is_json:
            return jsonify({'success': False, 'error': 'Задание не найдено'}), 404
        flash('Задание не найдено', 'error')
    
    return redirect(url_for('tasks'))


@app.route('/api/stats')
def get_stats_api():
    """API для получения статистики"""
    all_tasks = manager.list_all_tasks()
    
    return jsonify({
        'total_tasks': len(all_tasks),
        'available_tasks': len([t for t in all_tasks if t.status == 'available']),
        'assigned_tasks': len([t for t in all_tasks if t.status == 'assigned']),
        'completed_tasks': len([t for t in all_tasks if t.status == 'completed']),
        'total_workers': len(manager.workers)
    })


@app.route('/new-task')
def new_task_page():
    """Страница создания нового задания"""
    return render_template('new_task.html', workers=manager.workers)


@app.route('/new-worker')
def new_worker_page():
    """Страница добавления нового работника"""
    return render_template('new_worker.html')


if __name__ == '__main__':
    print("="*50)
    print("ВЕБ-ПАНЕЛЬ ВЛАДЕЛЬЦА БИЗНЕСА")
    print("="*50)
    print("Запуск сервера...")
    print("Откройте в браузере: http://localhost:5000")
    print("="*50)
    app.run(debug=True, host='0.0.0.0', port=5000)
