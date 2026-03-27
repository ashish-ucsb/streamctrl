import { useState, useEffect } from 'react';
import { Alert } from '../types/devices';
import { alerts$ } from '../streams/alertStream';

const MAX_ALERTS = 50;

export function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const sub = alerts$.subscribe(alert => {
      setAlerts(prev => [alert, ...prev].slice(0, MAX_ALERTS));
    });
    return () => sub.unsubscribe();
  }, []);

  function acknowledge(id: string) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  }

  function dismissAll() {
    setAlerts([]);
  }

  const unreadCount = alerts.filter(a => !a.acknowledged).length;

  return { alerts, unreadCount, acknowledge, dismissAll };
}
