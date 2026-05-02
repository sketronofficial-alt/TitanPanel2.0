#!/usr/bin/env python3
"""
Система управления задачами для малого бизнеса.
Позволяет владельцу выдавать задания работникам или добавлять в общий пул,
а работники могут сами выбирать задания из доступных.
"""

import json
import os
from datetime import datetime
from typing import Dict, List, Optional

DATA_FILE = "tasks_data.json"


class Task:
    def __init__(self, task_id: int, title: str, description: str, 
                 reward: float, status: str = "available", 
                 assigned_to: Optional[str] = None):
        self.task_id = task_id
        self.title = title
        self.description = description
        self.reward = reward
        self.status = status  # available, assigned, completed
        self.assigned_to = assigned_to
        self.created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    def to_dict(self) -> dict:
        return {
            "task_id": self.task_id,
            "title": self.title,
            "description": self.description,
            "reward": self.reward,
            "status": self.status,
            "assigned_to": self.assigned_to,
            "created_at": self.created_at
        }

    @classmethod
    def from_dict(cls, data: dict) -> 'Task':
        return cls(
            task_id=data["task_id"],
            title=data["title"],
            description=data["description"],
            reward=data["reward"],
            status=data["status"],
            assigned_to=data.get("assigned_to"),
        )


class TaskManager:
    def __init__(self):
        self.tasks: Dict[int, Task] = {}
        self.workers: List[str] = []
        self.next_task_id = 1
        self.load_data()

    def load_data(self):
        if os.path.exists(DATA_FILE):
            try:
                with open(DATA_FILE, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    self.tasks = {int(k): Task.from_dict(v) for k, v in data.get("tasks", {}).items()}
                    self.workers = data.get("workers", [])
                    self.next_task_id = data.get("next_task_id", 1)
            except (json.JSONDecodeError, KeyError):
                print("Файл данных поврежден. Начинаем с чистого листа.")

    def save_data(self):
        data = {
            "tasks": {str(k): v.to_dict() for k, v in self.tasks.items()},
            "workers": self.workers,
            "next_task_id": self.next_task_id
        }
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

    def add_worker(self, name: str):
        if name not in self.workers:
            self.workers.append(name)
            self.save_data()
            return True
        return False

    def create_task(self, title: str, description: str, reward: float, 
                    assign_to: Optional[str] = None) -> Task:
        task = Task(
            task_id=self.next_task_id,
            title=title,
            description=description,
            reward=reward,
            status="assigned" if assign_to else "available",
            assigned_to=assign_to
        )
        self.tasks[self.next_task_id] = task
        self.next_task_id += 1
        self.save_data()
        return task

    def get_available_tasks(self) -> List[Task]:
        return [t for t in self.tasks.values() if t.status == "available"]

    def get_worker_tasks(self, worker_name: str) -> List[Task]:
        return [t for t in self.tasks.values() if t.assigned_to == worker_name and t.status == "assigned"]

    def take_task(self, task_id: int, worker_name: str) -> bool:
        if task_id in self.tasks and self.tasks[task_id].status == "available":
            self.tasks[task_id].status = "assigned"
            self.tasks[task_id].assigned_to = worker_name
            self.save_data()
            return True
        return False

    def complete_task(self, task_id: int, worker_name: str) -> bool:
        if task_id in self.tasks and self.tasks[task_id].assigned_to == worker_name:
            self.tasks[task_id].status = "completed"
            self.save_data()
            return True
        return False

    def list_all_tasks(self) -> List[Task]:
        return list(self.tasks.values())


def print_menu(role: str):
    print("\n" + "="*50)
    if role == "owner":
        print("МЕНЮ ВЛАДЕЛЬЦА БИЗНЕСА")
        print("="*50)
        print("1. Добавить работника")
        print("2. Создать задание (в общий пул)")
        print("3. Назначить задание конкретному работнику")
        print("4. Просмотреть все задания")
        print("5. Просмотреть задания по работнику")
        print("6. Отметить задание как выполненное")
        print("7. Выход")
    else:
        print("МЕНЮ РАБОТНИКА")
        print("="*50)
        print("1. Просмотреть доступные задания")
        print("2. Взять задание")
        print("3. Мои задания")
        print("4. Отметить задание как выполненное")
        print("5. Выход")


def owner_menu(manager: TaskManager):
    while True:
        print_menu("owner")
        choice = input("\nВыберите действие (1-7): ").strip()
        
        if choice == "1":
            name = input("Введите имя работника: ").strip()
            if manager.add_worker(name):
                print(f"✓ Работник '{name}' добавлен!")
            else:
                print(f"✗ Работник '{name}' уже существует.")
        
        elif choice == "2":
            title = input("Название задания: ").strip()
            description = input("Описание: ").strip()
            try:
                reward = float(input("Вознаграждение (руб): ").strip())
                task = manager.create_task(title, description, reward)
                print(f"✓ Задание #{task.task_id} создано и доступно всем!")
            except ValueError:
                print("✗ Неверный формат вознаграждения.")
        
        elif choice == "3":
            if not manager.workers:
                print("✗ Сначала добавьте работников!")
                continue
            
            print("\nДоступные работники:")
            for i, w in enumerate(manager.workers, 1):
                print(f"{i}. {w}")
            
            try:
                idx = int(input("Выберите работника (номер): ").strip()) - 1
                if 0 <= idx < len(manager.workers):
                    worker = manager.workers[idx]
                    title = input("Название задания: ").strip()
                    description = input("Описание: ").strip()
                    reward = float(input("Вознаграждение (руб): ").strip())
                    task = manager.create_task(title, description, reward, assign_to=worker)
                    print(f"✓ Задание #{task.task_id} назначено работнику '{worker}'!")
                else:
                    print("✗ Неверный номер работника.")
            except ValueError:
                print("✗ Ошибка ввода.")
        
        elif choice == "4":
            tasks = manager.list_all_tasks()
            if not tasks:
                print("\nНет заданий.")
            else:
                print("\nВсе задания:")
                for task in tasks:
                    status_ru = {"available": "доступно", "assigned": "назначено", "completed": "выполнено"}
                    print(f"#{task.task_id} | {task.title} | {task.reward} руб | "
                          f"Статус: {status_ru.get(task.status, task.status)} | "
                          f"Работник: {task.assigned_to or '-'}")
        
        elif choice == "5":
            if not manager.workers:
                print("✗ Сначала добавьте работников!")
                continue
            
            name = input("Введите имя работника: ").strip()
            tasks = manager.get_worker_tasks(name)
            if not tasks:
                print(f"\nУ работника '{name}' нет активных заданий.")
            else:
                print(f"\nЗадания работника '{name}':")
                for task in tasks:
                    print(f"#{task.task_id} | {task.title} | {task.reward} руб")
        
        elif choice == "6":
            name = input("Введите имя работника: ").strip()
            tasks = manager.get_worker_tasks(name)
            if not tasks:
                print(f"\nУ работника '{name}' нет активных заданий.")
            else:
                print(f"\nАктивные задания работника '{name}':")
                for task in tasks:
                    print(f"#{task.task_id} | {task.title} | {task.reward} руб")
                
                try:
                    task_id = int(input("\nВведите номер задания для завершения: ").strip())
                    if manager.complete_task(task_id, name):
                        print(f"✓ Задание #{task_id} отмечено как выполненное!")
                    else:
                        print("✗ Не удалось завершить задание. Проверьте номер.")
                except ValueError:
                    print("✗ Неверный формат номера.")
        
        elif choice == "7":
            print("\nДо свидания!")
            break
        else:
            print("✗ Неверный выбор. Попробуйте снова.")


def worker_menu(manager: TaskManager):
    name = input("\nВведите ваше имя: ").strip()
    
    if name not in manager.workers:
        print(f"✗ Работник '{name}' не найден. Обратитесь к владельцу.")
        return
    
    while True:
        print_menu("worker")
        choice = input("\nВыберите действие (1-5): ").strip()
        
        if choice == "1":
            tasks = manager.get_available_tasks()
            if not tasks:
                print("\nНет доступных заданий.")
            else:
                print("\nДоступные задания:")
                for task in tasks:
                    print(f"#{task.task_id} | {task.title} | {task.description[:30]}... | {task.reward} руб")
        
        elif choice == "2":
            tasks = manager.get_available_tasks()
            if not tasks:
                print("\nНет доступных заданий.")
                continue
            
            try:
                task_id = int(input("Введите номер задания, которое хотите взять: ").strip())
                if manager.take_task(task_id, name):
                    print(f"✓ Задание #{task_id} успешно взято!")
                else:
                    print("✗ Не удалось взять задание. Возможно, его уже взяли.")
            except ValueError:
                print("✗ Неверный формат номера.")
        
        elif choice == "3":
            tasks = manager.get_worker_tasks(name)
            if not tasks:
                print(f"\nУ вас нет активных заданий.")
            else:
                print(f"\nВаши активные задания:")
                for task in tasks:
                    print(f"#{task.task_id} | {task.title} | {task.reward} руб")
        
        elif choice == "4":
            tasks = manager.get_worker_tasks(name)
            if not tasks:
                print(f"\nУ вас нет активных заданий.")
            else:
                print(f"\nВаши активные задания:")
                for task in tasks:
                    print(f"#{task.task_id} | {task.title} | {task.reward} руб")
                
                try:
                    task_id = int(input("\nВведите номер задания для завершения: ").strip())
                    if manager.complete_task(task_id, name):
                        print(f"✓ Задание #{task_id} отмечено как выполненное!")
                    else:
                        print("✗ Не удалось завершить задание. Проверьте номер.")
                except ValueError:
                    print("✗ Неверный формат номера.")
        
        elif choice == "5":
            print("\nДо свидания!")
            break
        else:
            print("✗ Неверный выбор. Попробуйте снова.")


def main():
    print("="*50)
    print("СИСТЕМА УПРАВЛЕНИЯ ЗАДАНИЯМИ")
    print("Для малого бизнеса")
    print("="*50)
    
    manager = TaskManager()
    
    while True:
        print("\nВыберите роль:")
        print("1. Владелец бизнеса")
        print("2. Работник")
        print("3. Выход")
        
        choice = input("\nВаш выбор (1-3): ").strip()
        
        if choice == "1":
            owner_menu(manager)
        elif choice == "2":
            worker_menu(manager)
        elif choice == "3":
            print("\nПрограмма завершена. До свидания!")
            break
        else:
            print("✗ Неверный выбор. Попробуйте снова.")


if __name__ == "__main__":
    main()
