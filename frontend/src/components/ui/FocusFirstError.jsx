import { useEffect, useRef } from 'react';
import { useFormikContext } from 'formik';

export default function FocusFirstError() {
  const { submitCount, isValid, isSubmitting } = useFormikContext();
  const anchorRef = useRef(null);
  const handledSubmit = useRef(0);

  useEffect(() => {
    if (submitCount === handledSubmit.current || isSubmitting || isValid) return;
    handledSubmit.current = submitCount;
    const form = anchorRef.current?.closest('form');
    form?.querySelector('[aria-invalid="true"]')?.focus();
  }, [submitCount, isValid, isSubmitting]);

  return <span ref={anchorRef} hidden />;
}
