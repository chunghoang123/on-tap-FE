import { createContext, useContext, useEffect, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const id = setTimeout(() => {
      setMessage('');
    }, 3000);
    return () => clearTimeout(id);
  }, [message]);

  return (
    <ToastContext.Provider value={{ message, showToast: setMessage }}>
      {children}
      {message && (
        <div className="toast" data-testid="toast" role="status">
          {message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { message: '', showToast: () => {} };
  }
  return ctx;
}

export default ToastProvider;
