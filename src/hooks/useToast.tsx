import { create } from 'zustand';
import { ToastProps } from '@/components/ui/Toast';
import { generateId } from '@/lib/utils';

interface ToastStore {
  toasts: ToastProps[];
  addToast: (toast: Omit<ToastProps, 'id' | 'onClose'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = generateId();
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          ...toast,
          id,
          onClose: (id) => {
            set((state) => ({
              toasts: state.toasts.filter((t) => t.id !== id),
            }));
          },
        },
      ],
    }));
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
  clearToasts: () => {
    set({ toasts: [] });
  },
}));

export const useToast = () => {
  const { toasts, addToast, removeToast, clearToasts } = useToastStore();

  const toast = {
    show: (options: Omit<ToastProps, 'id' | 'onClose'>) => {
      addToast(options);
    },
    success: (title: string, description?: string) => {
      addToast({ title, description, variant: 'success' });
    },
    error: (title: string, description?: string) => {
      addToast({ title, description, variant: 'error' });
    },
    warning: (title: string, description?: string) => {
      addToast({ title, description, variant: 'warning' });
    },
    info: (title: string, description?: string) => {
      addToast({ title, description, variant: 'info' });
    },
    promise: async <T,>(
      promise: Promise<T>,
      messages: {
        loading: string;
        success: string | ((data: T) => string);
        error: string | ((error: any) => string);
      }
    ) => {
      const id = generateId();
      addToast({
        title: messages.loading,
        variant: 'default',
        duration: 0,
      });

      try {
        const data = await promise;
        removeToast(id);
        addToast({
          title: typeof messages.success === 'function' ? messages.success(data) : messages.success,
          variant: 'success',
        });
        return data;
      } catch (error) {
        removeToast(id);
        addToast({
          title: typeof messages.error === 'function' ? messages.error(error) : messages.error,
          variant: 'error',
        });
        throw error;
      }
    },
  };

  return {
    toasts,
    toast,
    clearToasts,
  };
};

