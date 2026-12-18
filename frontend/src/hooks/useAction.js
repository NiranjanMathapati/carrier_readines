import { useState } from 'react';
import { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

// Runs a save/delete request, shows the result and prevents double clicks
export default function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (request, success, after) => {
    setBusy(true);
    try {
      const res = await request();
      if (success) toast(success);
      await after?.(res.data);
      return true;
    } catch (err) {
      toast(errorMessage(err), 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
