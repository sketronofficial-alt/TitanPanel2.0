import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';

export default function MyTasksScreen({ navigation, workerName }) {
  const [myTasks, setMyTasks] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadMyTasks = async () => {
    try {
      // Моковые данные для демонстрации
      const mockTasks = [
        {
          task_id: 10,
          title: 'Подготовить отчет',
          description: 'Составить ежемесячный отчет по продажам',
          reward: 3000,
          status: 'assigned',
          created_at: new Date().toISOString(),
        },
        {
          task_id: 11,
          title: 'Встретить клиентов',
          description: 'Встретить делегацию в аэропорту',
          reward: 2500,
          status: 'assigned',
          created_at: new Date().toISOString(),
        },
      ];
      
      setTasks(mockTasks);
    } catch (error) {
      console.error('Ошибка загрузки заданий:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMyTasks();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadMyTasks();
  };

  const handleCompleteTask = (task) => {
    Alert.alert(
      'Завершить задание?',
      `Вы уверены, что завершили задание "${task.title}"?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Завершить',
          onPress: async () => {
            try {
              // В реальном приложении:
              // const { completeTask } = require('../services/api');
              // await completeTask(task.task_id, workerName);
              
              setMyTasks(myTasks.filter(t => t.task_id !== task.task_id));
              Alert.alert('Успешно!', 'Задание отмечено как выполненное');
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось завершить задание');
            }
          },
        },
      ]
    );
  };

  const renderTaskCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.reward}>{item.reward} ₽</Text>
      </View>
      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>
      <View style={styles.cardFooter}>
        <Text style={styles.taskId}>Задание #{item.task_id}</Text>
        <TouchableOpacity
          style={styles.completeButton}
          onPress={() => handleCompleteTask(item)}
        >
          <Text style={styles.completeButtonText}>✓ Завершить</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Мои задания</Text>
        <Text style={styles.subtitle}>Ваши активные задания</Text>
      </View>

      <FlatList
        data={myTasks}
        renderItem={renderTaskCard}
        keyExtractor={(item) => item.task_id.toString()}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={loadMyTasks}
            colors={['#667eea']}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>Нет активных заданий</Text>
            <Text style={styles.emptySubtext}>
              Перейдите на главную чтобы взять задание
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.browseButtonText}>Найти задания</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.navButtonText}>🏠 Главная</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navButton, styles.navButtonActive]}
          onPress={() => navigation.navigate('MyTasks')}
        >
          <Text style={styles.navButtonText}>📋 Мои задания</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.navButtonText}>👤 Профиль</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 8,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  reward: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#667eea',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  taskId: {
    fontSize: 12,
    color: '#999',
  },
  completeButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  browseButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingVertical: 10,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
  },
  navButtonActive: {
    borderTopWidth: 3,
    borderTopColor: '#667eea',
  },
  navButtonText: {
    fontSize: 12,
    color: '#666',
  },
});
