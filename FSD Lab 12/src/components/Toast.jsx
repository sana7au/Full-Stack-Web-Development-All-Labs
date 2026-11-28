import { useEffect } from "react";

function Toast({ toast, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(toast.id), 2500);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  return <div className="toast">{toast.message}</div>;
}

export default Toast;
