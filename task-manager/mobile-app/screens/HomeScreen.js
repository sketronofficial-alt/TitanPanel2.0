import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';

export default function HomeScreen({ navigation, workerName }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTasks = async () => {
    try {
      // Для демонстрации используем моковые данные
      // В реальном приложении раскомментируйте API вызов
      // const { getAvailableTasks } = require('../services/api');
      // const data = await getAvailableTasks();
      
      // Моковые данные для демонстрации
      const mockTasks = [
        {
          task_id: 1,
          title: 'Убрать склад',
          description: 'Необходимо разобрать завалы на складе и разложить товары по полкам',
          reward: 1500,
          status: 'available',
          created_at: new Date().toISOString(),
        },
        {
          task_id: 2,
          title: 'Помыть окна',
          description: 'Помыть все окна в офисе на втором этаже',
          reward: 2000,
          status: 'available',
          created_at: new Date().toISOString(),
        },
        {
          task_id: 3,
          title: 'Курьерская доставка',
          description: 'Доставить документы в центральный офис',
          reward: 800,
          status: 'available',
          created_at: new Date().toISOString(),
        },
      ];
      
      setTasks(mockTasks);
    } catch (error) {
      console.error('Ошибка загрузки заданий:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadTasks();
  };

  const handleTakeTask = (task) => {
    navigation.navigate('TaskDetail', { 
      task, 
      workerName,
      onTaskTaken: () => {
        loadTasks();
      }
    });
  };

  const renderTaskCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => handleTakeTask(item)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.reward}>{item.reward} ₽</Text>
      </View>
      <Text style={styles.description} numberOfLines={2}>
        {item.description}
      </Text>
      <View style={styles.cardFooter}>
        <Text style={styles.taskId}>Задание #{item.task_id}</Text>
        <Text style={styles.takeButton}>Нажать чтобы взять →</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Загрузка заданий...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Привет, {workerName}! 👋</Text>
        <Text style={styles.subtitle}>Выберите задание для выполнения</Text>
      </View>

      <FlatList
        data={tasks}
        renderItem={renderTaskCard}
        keyExtractor={(item) => item.task_id.toString()}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={['#667eea']}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>Нет доступных заданий</Text>
            <Text style={styles.emptySubtext}>Загляните позже</Text>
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
  takeButton: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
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
