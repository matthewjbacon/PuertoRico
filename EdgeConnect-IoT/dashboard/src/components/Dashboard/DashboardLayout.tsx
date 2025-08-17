/**
 * EdgeConnect IoT Dashboard - Main Layout Component
 * Responsive dashboard layout with navigation and widget grid
 */

'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GridLayout, 
  Responsive, 
  WidthProvider,
  Layout as GridLayoutType 
} from 'react-grid-layout';
import { 
  useDashboardStore, 
  useDashboardLayout, 
  useDashboardWidgets,
  useIsEditing,
  useDashboardActions 
} from '@/store/dashboard.store';
import { DashboardWidget, WidgetType } from '@/types/dashboard';
import { cn } from '@/utils/cn';
import { 
  Menu, 
  Settings, 
  Plus, 
  Save, 
  RotateCcw, 
  Maximize2, 
  Minimize2,
  Sun,
  Moon,
  Monitor,
  Bell,
  Search,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// Import widget components
import DeviceStatusWidget from '../Widgets/DeviceStatusWidget';
import TelemetryChartWidget from '../Widgets/TelemetryChartWidget';
import MapWidget from '../Widgets/MapWidget';
import AlertsWidget from '../Widgets/AlertsWidget';
import MetricsWidget from '../Widgets/MetricsWidget';
import ControlPanelWidget from '../Widgets/ControlPanelWidget';
import TableWidget from '../Widgets/TableWidget';
import GaugeWidget from '../Widgets/GaugeWidget';
import HeatmapWidget from '../Widgets/HeatmapWidget';
import TimelineWidget from '../Widgets/TimelineWidget';
import KPIWidget from '../Widgets/KPIWidget';
import LogsWidget from '../Widgets/LogsWidget';

// Import sidebar components
import Sidebar from './Sidebar';
import WidgetLibrary from './WidgetLibrary';
import SettingsPanel from './SettingsPanel';

// Import utility components
import ConnectionStatus from '../Common/ConnectionStatus';
import LoadingSpinner from '../Common/LoadingSpinner';
import ErrorBoundary from '../Common/ErrorBoundary';

const ResponsiveGridLayout = WidthProvider(Responsive);

interface DashboardLayoutProps {
  className?: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ className }) => {
  // Store state
  const layout = useDashboardLayout();
  const widgets = useDashboardWidgets();
  const isEditing = useIsEditing();
  const { 
    setEditingMode, 
    setFullscreenMode, 
    saveLayout, 
    resetLayout,
    addWidget,
    updateWidget,
    removeWidget 
  } = useDashboardActions();

  // Local state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [widgetLibraryOpen, setWidgetLibraryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark' | 'auto'>('auto');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Responsive breakpoints
  const breakpoints = useMemo(() => ({
    lg: 1200,
    md: 996,
    sm: 768,
    xs: 480,
    xxs: 0,
  }), []);

  // Column counts for different breakpoints
  const cols = useMemo(() => ({
    lg: 12,
    md: 10,
    sm: 6,
    xs: 4,
    xxs: 2,
  }), []);

  // Convert dashboard widgets to grid layout format
  const gridLayout = useMemo(() => {
    return layout.widgets.map(widget => ({
      i: widget.id,
      x: widget.position.x,
      y: widget.position.y,
      w: widget.size.width,
      h: widget.size.height,
      minW: widget.size.minWidth || 2,
      minH: widget.size.minHeight || 2,
      maxW: widget.size.maxWidth || 12,
      maxH: widget.size.maxHeight || 12,
      isDraggable: widget.isDraggable && isEditing,
      isResizable: widget.isResizable && isEditing,
      isBounded: true,
      static: !isEditing,
    }));
  }, [layout.widgets, isEditing]);

  // Handle layout change
  const handleLayoutChange = useCallback((currentLayout: GridLayoutType[]) => {
    if (!isEditing) return;

    currentLayout.forEach(item => {
      const widget = layout.widgets.find(w => w.id === item.i);
      if (widget) {
        updateWidget(widget.id, {
          position: { x: item.x, y: item.y },
          size: { 
            width: item.w, 
            height: item.h,
            minWidth: item.minW,
            minHeight: item.minH,
            maxWidth: item.maxW,
            maxHeight: item.maxH,
          }
        });
      }
    });
  }, [isEditing, layout.widgets, updateWidget]);

  // Handle breakpoint change
  const handleBreakpointChange = useCallback((newBreakpoint: string) => {
    console.log('Breakpoint changed to:', newBreakpoint);
  }, []);

  // Toggle editing mode
  const toggleEditingMode = useCallback(() => {
    setEditingMode(!isEditing);
  }, [isEditing, setEditingMode]);

  // Toggle fullscreen mode
  const toggleFullscreenMode = useCallback(() => {
    setFullscreenMode(!layout.isFullscreen);
  }, [layout.isFullscreen, setFullscreenMode]);

  // Toggle theme
  const toggleTheme = useCallback(() => {
    const newTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'auto' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  }, [theme]);

  // Save layout
  const handleSaveLayout = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await saveLayout();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save layout');
    } finally {
      setIsLoading(false);
    }
  }, [saveLayout]);

  // Reset layout
  const handleResetLayout = useCallback(() => {
    if (confirm('Are you sure you want to reset the dashboard? This action cannot be undone.')) {
      resetLayout();
    }
  }, [resetLayout]);

  // Add widget from library
  const handleAddWidget = useCallback((widgetType: WidgetType, config: any) => {
    const newWidget: DashboardWidget = {
      id: `widget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: widgetType,
      title: `New ${widgetType.replace('_', ' ')} Widget`,
      description: `A new ${widgetType.replace('_', ' ')} widget`,
      position: { x: 0, y: 0 },
      size: { width: 4, height: 3 },
      config,
      dataSource: {
        type: 'api',
        endpoint: '/api/widgets/data',
        method: 'GET',
        headers: {},
        params: {},
        cache: true,
        cacheTTL: 300,
        retry: true,
        maxRetries: 3,
        timeout: 10000,
      },
      refreshInterval: 30,
      isVisible: true,
      isCollapsible: true,
      isResizable: true,
      isDraggable: true,
      permissions: {
        canView: true,
        canEdit: true,
        canDelete: true,
        canConfigure: true,
        canExport: true,
        roles: [],
        users: [],
      },
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'current-user',
      updatedBy: 'current-user',
    };

    addWidget(newWidget);
    setWidgetLibraryOpen(false);
  }, [addWidget]);

  // Remove widget
  const handleRemoveWidget = useCallback((widgetId: string) => {
    if (confirm('Are you sure you want to remove this widget?')) {
      removeWidget(widgetId);
    }
  }, [removeWidget]);

  // Render widget based on type
  const renderWidget = useCallback((widget: DashboardWidget) => {
    const widgetState = widgets[widget.id];
    const commonProps = {
      id: widget.id,
      config: widget.config,
      isEditing,
      onRemove: () => handleRemoveWidget(widget.id),
      onUpdate: (updates: Partial<DashboardWidget>) => updateWidget(widget.id, updates),
    };

    switch (widget.type) {
      case WidgetType.DEVICE_STATUS:
        return <DeviceStatusWidget {...commonProps} />;
      case WidgetType.TELEMETRY_CHART:
        return <TelemetryChartWidget {...commonProps} />;
      case WidgetType.MAP:
        return <MapWidget {...commonProps} />;
      case WidgetType.ALERTS:
        return <AlertsWidget {...commonProps} />;
      case WidgetType.METRICS:
        return <MetricsWidget {...commonProps} />;
      case WidgetType.CONTROL_PANEL:
        return <ControlPanelWidget {...commonProps} />;
      case WidgetType.TABLE:
        return <TableWidget {...commonProps} />;
      case WidgetType.GAUGE:
        return <GaugeWidget {...commonProps} />;
      case WidgetType.HEATMAP:
        return <HeatmapWidget {...commonProps} />;
      case WidgetType.TIMELINE:
        return <TimelineWidget {...commonProps} />;
      case WidgetType.KPI:
        return <KPIWidget {...commonProps} />;
      case WidgetType.LOGS:
        return <LogsWidget {...commonProps} />;
      default:
        return (
          <div className="p-4 text-center text-gray-500">
            Unknown widget type: {widget.type}
          </div>
        );
    }
  }, [widgets, isEditing, handleRemoveWidget, updateWidget]);

  // Effect to apply theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Effect to handle fullscreen
  useEffect(() => {
    if (layout.isFullscreen) {
      document.documentElement.requestFullscreen?.();
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.();
    }
  }, [layout.isFullscreen]);

  return (
    <div className={cn(
      'min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200',
      layout.isFullscreen && 'fixed inset-0 z-50',
      className
    )}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left side */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
            </button>
            
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              EdgeConnect IoT Dashboard
            </h1>
            
            <ConnectionStatus />
          </div>

          {/* Center - Search */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search devices, metrics, alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Toggle theme"
            >
              {theme === 'light' && <Sun size={20} />}
              {theme === 'dark' && <Moon size={20} />}
              {theme === 'auto' && <Monitor size={20} />}
            </button>

            {/* Notifications */}
            <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </button>

            {/* User menu */}
            <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              <User size={20} />
            </button>

            {/* Dashboard controls */}
            <div className="flex items-center space-x-1 ml-4">
              <button
                onClick={toggleEditingMode}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isEditing
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                )}
              >
                {isEditing ? 'Exit Edit' : 'Edit'}
              </button>

              {isEditing && (
                <>
                  <button
                    onClick={() => setWidgetLibraryOpen(true)}
                    className="px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors text-sm font-medium"
                  >
                    <Plus size={16} className="inline mr-1" />
                    Add Widget
                  </button>

                  <button
                    onClick={handleSaveLayout}
                    disabled={isLoading}
                    className="px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm font-medium"
                  >
                    {isLoading ? <LoadingSpinner size={16} /> : <Save size={16} className="inline mr-1" />}
                    Save
                  </button>

                  <button
                    onClick={handleResetLayout}
                    className="px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors text-sm font-medium"
                  >
                    <RotateCcw size={16} className="inline mr-1" />
                    Reset
                  </button>
                </>
              )}

              <button
                onClick={toggleFullscreenMode}
                className="px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
              >
                {layout.isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              <button
                onClick={() => setSettingsOpen(true)}
                className="px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
              >
                <Settings size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg"
            >
              <Sidebar />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dashboard content */}
        <main className="flex-1 p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-lg text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Widget grid */}
          <ErrorBoundary>
            <ResponsiveGridLayout
              className="layout"
              layouts={{ lg: gridLayout }}
              breakpoints={breakpoints}
              cols={cols}
              rowHeight={layout.gridConfig.rowHeight}
              margin={layout.gridConfig.margin}
              containerPadding={layout.gridConfig.containerPadding}
              onLayoutChange={handleLayoutChange}
              onBreakpointChange={handleBreakpointChange}
              isDraggable={layout.gridConfig.isDraggable && isEditing}
              isResizable={layout.gridConfig.isResizable && isEditing}
              useCSSTransforms={layout.gridConfig.useCSSTransforms}
              preventCollision={layout.gridConfig.preventCollision}
              isBounded={layout.gridConfig.isBounded}
              compactType="vertical"
              measureBeforeMount={false}
            >
              {layout.widgets.map((widget) => (
                <div key={widget.id} className="widget-container">
                  <ErrorBoundary key={widget.id}>
                    {renderWidget(widget)}
                  </ErrorBoundary>
                </div>
              ))}
            </ResponsiveGridLayout>
          </ErrorBoundary>

          {/* Empty state */}
          {layout.widgets.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <Plus size={48} className="text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No widgets yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Start building your dashboard by adding some widgets
              </p>
              <button
                onClick={() => setWidgetLibraryOpen(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Your First Widget
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Modals and overlays */}
      <AnimatePresence>
        {widgetLibraryOpen && (
          <WidgetLibrary
            isOpen={widgetLibraryOpen}
            onClose={() => setWidgetLibraryOpen(false)}
            onAddWidget={handleAddWidget}
          />
        )}

        {settingsOpen && (
          <SettingsPanel
            isOpen={settingsOpen}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardLayout;
