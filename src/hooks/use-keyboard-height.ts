import { useState, useEffect } from 'react';

export const useKeyboardHeight = () => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if ('virtualKeyboard' in navigator) {
      const vk = (navigator as any).virtualKeyboard;
      
      const updateHeight = () => {
        const rect = vk.boundingRect;
        setKeyboardHeight(rect.height);
      };

      vk.addEventListener('geometrychange', updateHeight);
      return () => vk.removeEventListener('geometrychange', updateHeight);
    }
  }, []);

  return keyboardHeight;
};
