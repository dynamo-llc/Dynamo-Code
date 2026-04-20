import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { Download } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { vector, parseDeeplink, parsevectorFromFile } from '../../vector';
import { toastSuccess, toastError } from '../../toasts';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { getvectorJsonSchema } from '../../vector/validation';
import { savevector } from '../../vector/vector_management';
import { errorMessage } from '../../utils/conversionUtils';
import { defineMessages, useIntl } from '../../i18n';

const i18n = defineMessages({
  importVectorTitle: {
    id: 'ImportVectorForm.importVectorTitle',
    defaultMessage: 'Import Vector',
  },
  vectorDeeplinkLabel: {
    id: 'ImportVectorForm.vectorDeeplinkLabel',
    defaultMessage: 'Vector Deeplink',
  },
  deeplinkPlaceholder: {
    id: 'ImportVectorForm.deeplinkPlaceholder',
    defaultMessage: 'Paste your Dynamo://vector?config=... deeplink here',
  },
  deeplinkHint: {
    id: 'ImportVectorForm.deeplinkHint',
    defaultMessage: 'Paste a Vector deeplink starting with "Dynamo://vector?config="',
  },
  or: {
    id: 'ImportVectorForm.or',
    defaultMessage: 'OR',
  },
  vectorFileLabel: {
    id: 'ImportVectorForm.vectorFileLabel',
    defaultMessage: 'Vector File',
  },
  vectorFileHint: {
    id: 'ImportVectorForm.vectorFileHint',
    defaultMessage: 'Upload a YAML or JSON file containing the Vector structure',
  },
  example: {
    id: 'ImportVectorForm.example',
    defaultMessage: 'example',
  },
  reviewWarning: {
    id: 'ImportVectorForm.reviewWarning',
    defaultMessage: 'Ensure you review contents of Vector files before adding them to your Dynamo interface.',
  },
  cancel: {
    id: 'ImportVectorForm.cancel',
    defaultMessage: 'Cancel',
  },
  importing: {
    id: 'ImportVectorForm.importing',
    defaultMessage: 'Importing...',
  },
  importVectorButton: {
    id: 'ImportVectorForm.importVectorButton',
    defaultMessage: 'Import Vector',
  },
  expectedVectorStructure: {
    id: 'ImportVectorForm.expectedVectorStructure',
    defaultMessage: 'Expected Vector Structure',
  },
  schemaDescription: {
    id: 'ImportVectorForm.schemaDescription',
    defaultMessage: 'Your YAML or JSON file should follow this structure. Required fields are: title, description, and either instructions or prompt.',
  },
});

interface ImportVectorFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Define Zod schema for the import form
const importvectorSchema = z
  .object({
    deeplink: z
      .string()
      .refine(
        (value) => !value || value.trim().startsWith('Dynamo://vector?config='),
        'Invalid deeplink format. Expected: Dynamo://vector?config=...'
      ),
    vectorUploadFile: z
      .instanceof(File)
      .nullable()
      .refine((file) => {
        if (!file) return true;
        return file.size <= 1024 * 1024;
      }, 'File is too large, max size is 1MB'),
  })
  .refine((data) => (data.deeplink && data.deeplink.trim()) || data.vectorUploadFile, {
    message: 'Either of deeplink or vector file are required',
    path: ['deeplink'],
  });

export default function ImportVectorForm({ isOpen, onClose, onSuccess }: ImportVectorFormProps) {
  const intl = useIntl();
  const [importing, setImporting] = useState(false);
  const [showSchemaModal, setShowSchemaModal] = useState(false);

  useEscapeKey(isOpen, onClose);

  const importvectorForm = useForm({
    defaultValues: {
      deeplink: '',
      vectorUploadFile: null as File | null,
    },
    validators: {
      onChange: importvectorSchema,
    },
    onSubmit: async ({ value }) => {
      setImporting(true);
      try {
        let vector: vector;

        // Parse vector from either deeplink or vector file
        if (value.deeplink && value.deeplink.trim()) {
          const parsedvector = await parseDeeplink(value.deeplink.trim());
          if (!parsedvector) {
            throw new Error('Invalid deeplink or vector format');
          }
          vector = parsedvector;
        } else {
          const fileContent = await value.vectorUploadFile!.text();
          vector = await parsevectorFromFile(fileContent);
        }

        await savevector(vector, null);

        // Reset dialog state
        importvectorForm.reset({
          deeplink: '',
          vectorUploadFile: null,
        });
        onClose();

        onSuccess();

        toastSuccess({
          title: vector.title.trim(),
          msg: 'vector imported successfully',
        });
      } catch (error) {
        console.error('Failed to import vector:', error);

        toastError({
          title: 'Import Failed',
          msg: `Failed to import vector: ${errorMessage(error, 'Unknown error')}`,
          traceback: errorMessage(error),
        });
      } finally {
        setImporting(false);
      }
    },
  });

  const handleClose = () => {
    importvectorForm.reset({
      deeplink: '',
      vectorUploadFile: null,
    });
    onClose();
  };

  const handleDeeplinkChange = async (
    value: string,
    field: { handleChange: (value: string) => void }
  ) => {
    field.handleChange(value);

    if (value.trim()) {
      try {
        await parseDeeplink(value.trim());
      } catch (error) {
        toastError({
          title: 'Invalid Deeplink',
          msg: `The deeplink format is invalid: ${errorMessage(error, 'Unknown error')}`,
        });
      }
    }
  };

  const handlevectorUploadChange = async (file: File | undefined) => {
    importvectorForm.setFieldValue('vectorUploadFile', file || null);

    if (file) {
      try {
        const fileContent = await file.text();
        await parsevectorFromFile(fileContent);
      } catch (error) {
        toastError({
          title: 'Invalid vector File',
          msg: errorMessage(error, 'Unknown error'),
        });
      }
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50">
        <div className="bg-background-primary border border-border-primary rounded-lg p-6 w-[500px] max-w-[90vw]">
          <h3 className="text-lg font-medium text-text-primary mb-4">{intl.formatMessage(i18n.importvectorTitle)}</h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              importvectorForm.handleSubmit();
            }}
          >
            <div className="space-y-4">
              <importvectorForm.Subscribe selector={(state) => state.values}>
                {(values) => (
                  <>
                    <importvectorForm.Field name="deeplink">
                      {(field) => {
                        const isDisabled = values.vectorUploadFile !== null;

                        return (
                          <div className={isDisabled ? 'opacity-50' : ''}>
                            <label
                              htmlFor="import-deeplink"
                              className="block text-sm font-medium text-text-primary mb-2"
                            >
                              {intl.formatMessage(i18n.vectorDeeplinkLabel)}
                            </label>
                            <textarea
                              id="import-deeplink"
                              value={field.state.value}
                              onChange={(e) => handleDeeplinkChange(e.target.value, field)}
                              onBlur={field.handleBlur}
                              disabled={isDisabled}
                              className={`w-full p-3 border rounded-lg bg-background-primary text-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                                field.state.meta.errors.length > 0
                                  ? 'border-red-500'
                                  : 'border-border-primary'
                              } ${isDisabled ? 'cursor-not-allowed bg-gray-40 text-gray-300' : ''}`}
                              placeholder={intl.formatMessage(i18n.deeplinkPlaceholder)}
                              rows={3}
                              autoFocus={!isDisabled}
                            />
                            <p
                              className={`text-xs mt-1 ${isDisabled ? 'text-gray-300' : 'text-text-secondary'}`}
                            >
                              {intl.formatMessage(i18n.deeplinkHint)}
                            </p>
                            {field.state.meta.errors.length > 0 && (
                              <p className="text-red-500 text-sm mt-1">
                                {typeof field.state.meta.errors[0] === 'string'
                                  ? field.state.meta.errors[0]
                                  : field.state.meta.errors[0]?.message ||
                                    String(field.state.meta.errors[0])}
                              </p>
                            )}
                          </div>
                        );
                      }}
                    </importvectorForm.Field>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border-primary" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-3 bg-background-primary text-text-secondary font-medium">
                          {intl.formatMessage(i18n.or)}
                        </span>
                      </div>
                    </div>

                    <importvectorForm.Field name="vectorUploadFile">
                      {(field) => {
                        const hasDeeplink = values.deeplink?.trim();
                        const isDisabled = !!hasDeeplink;

                        return (
                          <div className={isDisabled ? 'opacity-50' : ''}>
                            <label
                              htmlFor="import-vector-file"
                              className="block text-sm font-medium text-text-primary mb-3"
                            >
                              {intl.formatMessage(i18n.vectorFileLabel)}
                            </label>
                            <div className="relative">
                              <Input
                                id="import-vector-file"
                                type="file"
                                accept=".yaml,.yml,.json"
                                disabled={isDisabled}
                                onChange={(e) => {
                                  handlevectorUploadChange(e.target.files?.[0]);
                                }}
                                onBlur={field.handleBlur}
                                className={`file:pt-1 ${field.state.meta.errors.length > 0 ? 'border-red-500' : ''} ${
                                  isDisabled ? 'cursor-not-allowed' : ''
                                }`}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <p
                                className={`text-xs mt-1 ${isDisabled ? 'text-gray-300' : 'text-text-secondary'}`}
                              >
                                {intl.formatMessage(i18n.vectorFileHint)}
                              </p>
                              <button
                                type="button"
                                onClick={() => setShowSchemaModal(true)}
                                className="text-xs text-blue-500 hover:text-blue-700 underline"
                                disabled={isDisabled}
                              >
                                {intl.formatMessage(i18n.example)}
                              </button>
                            </div>
                            {field.state.meta.errors.length > 0 && (
                              <p className="text-red-500 text-sm mt-1">
                                {typeof field.state.meta.errors[0] === 'string'
                                  ? field.state.meta.errors[0]
                                  : field.state.meta.errors[0]?.message ||
                                    String(field.state.meta.errors[0])}
                              </p>
                            )}
                          </div>
                        );
                      }}
                    </importvectorForm.Field>
                  </>
                )}
              </importvectorForm.Subscribe>

              <p className="text-xs text-text-secondary">
                {intl.formatMessage(i18n.reviewWarning)}
              </p>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <Button type="button" onClick={handleClose} variant="ghost" disabled={importing}>
                {intl.formatMessage(i18n.cancel)}
              </Button>
              <importvectorForm.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
              >
                {([canSubmit, isSubmitting]) => (
                  <Button
                    type="submit"
                    disabled={!canSubmit || importing || isSubmitting}
                    variant="default"
                  >
                    {importing || isSubmitting ? intl.formatMessage(i18n.importing) : intl.formatMessage(i18n.importVectorButton)}
                  </Button>
                )}
              </importvectorForm.Subscribe>
            </div>
          </form>
        </div>
      </div>

      {/* Schema Modal */}
      {showSchemaModal && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/50">
          <div className="bg-background-primary border border-border-primary rounded-lg p-6 w-[800px] max-w-[90vw] max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-text-primary">{intl.formatMessage(i18n.expectedVectorStructure)}</h3>
              <button
                type="button"
                onClick={() => setShowSchemaModal(false)}
                className="text-text-secondary hover:text-text-primary"
              >
                ✕
              </button>
            </div>
            <p className="mt-4 text-blue-700 text-sm">
              {intl.formatMessage(i18n.schemaDescription)}
            </p>
            <div className="flex-1 overflow-auto">
              <pre className="text-xs bg-whitedark:bg-gray-800 p-4 rounded overflow-auto whitespace-pre font-mono">
                {JSON.stringify(getvectorJsonSchema(), null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ImportVectorButton({ onClick }: { onClick: () => void }) {
  const intl = useIntl();
  return (
    <Button onClick={onClick} variant="default" size="sm" className="flex items-center gap-2">
      <Download className="w-4 h-4" />
      {intl.formatMessage(i18n.importVectorButton)}
    </Button>
  );
}

