import React, { createContext, useContext, useState, useEffect } from 'react';
import { emergencyService } from '../services/recoveryService';

const EmergencyContext = createContext();

export const EmergencyProvider = ({ children }) => {
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [emergencyData, setEmergencyData] = useState(null);
  const [timerSeconds, setTimerSeconds] = useState(300);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isEmergencyActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isEmergencyActive, timerSeconds]);

  const activateEmergency = async (triggeredBy = 'button_click') => {
    setLoading(true);
    try {
      const data = await emergencyService.triggerEmergency({ triggeredBy });
      setEmergencyData(data);
      setIsEmergencyActive(true);
      setTimerSeconds(300); // 5 minute crisis timer
      return data;
    } catch (err) {
      console.error('Emergency activation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const deactivateEmergency = async () => {
    if (emergencyData?.emergencyId) {
      await emergencyService.resolveEmergency(emergencyData.emergencyId);
    }
    setIsEmergencyActive(false);
    setEmergencyData(null);
  };

  return (
    <EmergencyContext.Provider value={{
      isEmergencyActive,
      emergencyData,
      timerSeconds,
      loading,
      activateEmergency,
      deactivateEmergency
    }}>
      {children}
    </EmergencyContext.Provider>
  );
};

export const useEmergency = () => useContext(EmergencyContext);
