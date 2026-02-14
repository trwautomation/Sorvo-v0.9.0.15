'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, XCircle, X } from 'lucide-react';

interface FormResultModalProps {
  state: 'idle' | 'success' | 'error';
  onClose: () => void;
}

export function FormResultModal({ state, onClose }: FormResultModalProps) {
  const isSuccess = state === 'success';

  return (
    <Dialog.Root open={state !== 'idle'} onOpenChange={() => onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-lg p-8 w-[calc(100%-2rem)] max-w-md shadow-xl focus:outline-none">
          <Dialog.Close asChild>
            <button
              className="absolute top-4 right-4 p-1 rounded-md text-graphite/40 hover:text-graphite hover:bg-charcoal/5 transition-colors"
              aria-label="Sluiten"
            >
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>

          <div className="text-center pt-2">
            {isSuccess ? (
              <CheckCircle2 className="w-12 h-12 text-sage mx-auto mb-4" />
            ) : (
              <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            )}
            <Dialog.Title className="text-xl font-bold text-charcoal mb-2">
              {isSuccess ? 'Bericht verzonden' : 'Er is iets misgegaan'}
            </Dialog.Title>
            <Dialog.Description className="text-graphite/70 leading-relaxed">
              {isSuccess
                ? 'Bedankt voor je bericht! We nemen zo snel mogelijk contact met je op.'
                : 'Probeer het opnieuw of mail ons direct op info@sorvo.store.'}
            </Dialog.Description>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
