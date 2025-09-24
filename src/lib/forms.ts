import type { UseFormReturn } from "react-hook-form";

export const getFormDataFromObject = (data: Record<string, string | Blob>) => {
  const formData = new FormData();

  for (const field in data) {
    formData.set(field, data[field]!);
  }

  return formData;
};

export const setValidationError = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  form: UseFormReturn<any>,
  errorsBag: Record<string, string[]> = {},
) => {
  const keys = Object.getOwnPropertyNames(errorsBag);
  keys.forEach((key) => {
    if (errorsBag[key]?.length) {
      form.setError(key, {
        message: errorsBag[key][0],
      });
    }
  });
};
