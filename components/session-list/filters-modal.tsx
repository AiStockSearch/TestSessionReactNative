// Модальное окно фильтров

import { useState, useEffect } from 'react';
import { StyleSheet, Modal, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useDebounce } from '@/hooks/use-debounce';
import type { FilterOptions } from '@/types/session';

interface FiltersModalProps {
  visible: boolean;
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onClose: () => void;
}

export function FiltersModal({
  visible,
  filters,
  onFiltersChange,
  onClose,
}: FiltersModalProps) {
  const textColor = useThemeColor({}, 'text');
  const backgroundColor = useThemeColor({}, 'background');
  const modalContentBg = useThemeColor({}, 'background');
  const borderColor = useThemeColor({}, 'border');
  const [routeSearchLocal, setRouteSearchLocal] = useState(filters.routeSearch || '');
  const debouncedRouteSearch = useDebounce(routeSearchLocal, 300);

  // Синхронизируем локальное состояние с props при изменении filters
  useEffect(() => {
    setRouteSearchLocal(filters.routeSearch || '');
  }, [filters.routeSearch]);

  // Применяем debounced значение к фильтрам
  useEffect(() => {
    if (debouncedRouteSearch !== filters.routeSearch) {
      onFiltersChange({ ...filters, routeSearch: debouncedRouteSearch });
    }
  }, [debouncedRouteSearch]);

  const toggleFilter = (key: keyof FilterOptions) => {
    onFiltersChange({
      ...filters,
      [key]: !filters[key],
    });
  };

  const resetFilters = () => {
    onFiltersChange({});
  };

  const applyFilters = () => {
    onClose();
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value === true || (typeof value === 'string' && value.length > 0),
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}>
      <ThemedView style={styles.modalOverlay}>
        <ThemedView
          style={[
            styles.modalContent,
            { backgroundColor: modalContentBg },
          ]}>
          <View style={[styles.modalHeader, { borderBottomColor: borderColor }]}>
            <ThemedText type="title" style={styles.modalTitle}>
              Фильтры
            </ThemedText>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <ThemedText type="link" style={styles.closeButtonText}>
                ✕
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.scrollWrapper}>
            <ScrollView
              style={styles.scrollContent}
              contentContainerStyle={styles.scrollContentContainer}
              showsVerticalScrollIndicator={true}>
              <View style={styles.checkboxes}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => toggleFilter('jsErrors')}>
                <ThemedText>
                  {filters.jsErrors ? '☑' : '☐'} JS Errors
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => toggleFilter('failedRequests')}>
                <ThemedText>
                  {filters.failedRequests ? '☑' : '☐'} Failed Requests
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => toggleFilter('pendingRequests')}>
                <ThemedText>
                  {filters.pendingRequests ? '☑' : '☐'} Pending Requests
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => toggleFilter('rageClicks')}>
                <ThemedText>
                  {filters.rageClicks ? '☑' : '☐'} Rage Clicks
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => toggleFilter('deadClicks')}>
                <ThemedText>
                  {filters.deadClicks ? '☑' : '☐'} Dead Clicks
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => toggleFilter('corrupted')}>
                <ThemedText>
                  {filters.corrupted ? '☑' : '☐'} Corrupted
                </ThemedText>
              </TouchableOpacity>
            </View>

            <View style={styles.search}>
              <ThemedText style={styles.searchLabel}>Поиск по route:</ThemedText>
              <TextInput
                style={[styles.searchInput, { color: textColor, backgroundColor }]}
                value={routeSearchLocal}
                onChangeText={setRouteSearchLocal}
                placeholder="Введите URL или regex"
                placeholderTextColor="#999"
                accessibilityLabel="Поиск по route"
                accessibilityHint="Введите URL или регулярное выражение для поиска"
              />
              <TouchableOpacity
                style={styles.regexToggle}
                onPress={() =>
                  onFiltersChange({
                    ...filters,
                    routeSearchRegex: !filters.routeSearchRegex,
                  })
                }>
                <ThemedText>
                  {filters.routeSearchRegex ? '☑' : '☐'} Regex
                </ThemedText>
              </TouchableOpacity>
            </View>
            </ScrollView>
          </View>

          <View style={[styles.modalFooter, { borderTopColor: borderColor }]}>
            <TouchableOpacity
              style={[styles.footerButton, styles.resetButton]}
              onPress={resetFilters}>
              <ThemedText style={styles.resetButtonText}>
                Сбросить
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.footerButton,
                styles.applyButton,
                hasActiveFilters && styles.applyButtonActive,
              ]}
              onPress={applyFilters}>
              <ThemedText
                style={[
                  styles.applyButtonText,
                  hasActiveFilters && styles.applyButtonTextActive,
                ]}>
                Применить
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '80%',
    maxHeight: '80%',
    minHeight: 300,
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  scrollWrapper: {
    flex: 1,
    minHeight: 200,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  checkboxes: {
    marginBottom: 16,
  },
  checkbox: {
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  search: {
    marginBottom: 12,
  },
  searchLabel: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 8,
  },
  regexToggle: {
    paddingVertical: 8,
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 12,
  },
  footerButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: '#F5F5F5',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  applyButton: {
    backgroundColor: '#E0E0E0',
  },
  applyButtonActive: {
    backgroundColor: '#0a7ea4',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  applyButtonTextActive: {
    color: '#FFFFFF',
  },
});
