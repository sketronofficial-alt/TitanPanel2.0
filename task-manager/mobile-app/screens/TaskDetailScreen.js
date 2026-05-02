import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

export default function TaskDetailScreen({ route, navigation, workerName }) {
  const { task, onTaskTaken } = route.params;
  const [taking, setTaking] = useState(false);

  const handleTakeTask = () => {
    Alert.alert(
      'Взять задание?',
      `Вы уверены, что хотите взять задание "${task.title}"?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Взять',
          onPress: async () => {
            setTaking(true);
            try {
              // В реальном приложении:
              // const { takeTask } = require('../services/api');
              // await takeTask(task.task_id, workerName);
              
              // Имитация задержки
              await new Promise(resolve => setTimeout(resolve, 500));
              
              Alert.alert('Успешно!', 'Задание добавлено в ваши задания');
              onTaskTaken();
              navigation.navigate('MyTasks');
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось взять задание');
            } finally {
              setTaking(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.reward}>{task.reward} ₽</Text>
      </View>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>🟢 Доступно</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Описание задания</Text>
        <Text style={styles.description}>{task.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Детали</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>ID задания:</Text>
          <Text style={styles.detailValue}>#{task.task_id}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Дата создания:</Text>
          <Text style={styles.detailValue}>
            {new Date(task.created_at).toLocaleDateString('ru-RU')}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.takeButton, taking && styles.buttonDisabled]}
        onPress={handleTakeTask}
        disabled={taking}
      >
        <Text style={styles.takeButtonText}>
          {taking ? 'Обработка...' : 'Взять задание'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.cancelButtonText}>Отмена</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  reward: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#667eea',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#d4edda',
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 20,
  },
  badgeText: {
    color: '#155724',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 15,
    marginHorizontal: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  takeButton: {
    backgroundColor: '#667eea',
    marginHorizontal: 15,
    marginTop: 20,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  takeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    marginHorizontal: 15,
    marginTop: 10,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#eee',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
});
