import { useState, useCallback } from 'react';
import { useForm } from '@tanstack/react-form';
import { X, Save, Loader2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { toastSuccess, toastError } from '../../../toasts';
import { savevector } from '../../../vector/vector_management';
import { vector } from '../../../vector';
import { SubvectorFormData } from './vectorFormSchema';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import KeyValueEditor from './KeyValueEditor';
import { defineMessages, useIntl } from '../../../i18n';

const i18n = defineMessages({
  title: {
    id: 'createSubvectorInline.title',
    defaultMessage: 'Create New Subvector',
  },
  subtitle: {
    id: 'createSubvectorInline.subtitle',
    defaultMessage: 'Create a simple vector to use as a callable tool in your main vector',
  },
  closeModal: {
    id: 'createSubvectorInline.closeModal',
    defaultMessage: 'Close create subvector modal',
  },
  nameLabel: {
    id: 'createSubvectorInline.nameLabel',
    defaultMessage: 'Name',
  },
  namePlaceholder: {
    id: 'createSubvectorInline.namePlaceholder',
    defaultMessage: 'e.g., security_scan',
  },
  nameHint: {
    id: 'createSubvectorInline.nameHint',
    defaultMessage: 'Unique identifier used to generate the tool name',
  },
  vectorTitleLabel: {
    id: 'createSubvectorInline.vectorTitleLabel',
    defaultMessage: 'vector Title',
  },
  vectorTitlePlaceholder: {
    id: 'createSubvectorInline.vectorTitlePlaceholder',
    defaultMessage: 'e.g., Security Analysis Tool',
  },
  vectorDescriptionLabel: {
    id: 'createSubvectorInline.vectorDescriptionLabel',
    defaultMessage: 'vector Description',
  },
  vectorDescriptionPlaceholder: {
    id: 'createSubvectorInline.vectorDescriptionPlaceholder',
    defaultMessage: 'What this vector does when executed',
  },
  instructionsLabel: {
    id: 'createSubvectorInline.instructionsLabel',
    defaultMessage: 'Instructions',
  },
  instructionsPlaceholder: {
    id: 'createSubvectorInline.instructionsPlaceholder',
    defaultMessage: 'Instructions for the AI when this subvector is called...',
  },
  toolDescriptionLabel: {
    id: 'createSubvectorInline.toolDescriptionLabel',
    defaultMessage: 'Tool Description',
  },
  toolDescriptionPlaceholder: {
    id: 'createSubvectorInline.toolDescriptionPlaceholder',
    defaultMessage: 'Optional description shown when this is called as a tool',
  },
  sequentialLabel: {
    id: 'createSubvectorInline.sequentialLabel',
    defaultMessage: 'Sequential when repeated',
  },
  sequentialHint: {
    id: 'createSubvectorInline.sequentialHint',
    defaultMessage: '(Forces sequential execution of multiple instances)',
  },
  preconfiguredValues: {
    id: 'createSubvectorInline.preconfiguredValues',
    defaultMessage: 'Pre-configured Values',
  },
  preconfiguredValuesHint: {
    id: 'createSubvectorInline.preconfiguredValuesHint',
    defaultMessage: 'Optional parameter values that are always passed to the subvector',
  },
  cancel: {
    id: 'createSubvectorInline.cancel',
    defaultMessage: 'Cancel',
  },
  creating: {
    id: 'createSubvectorInline.creating',
    defaultMessage: 'Creating...',
  },
  createAndAdd: {
    id: 'createSubvectorInline.createAndAdd',
    defaultMessage: 'Create & Add Subvector',
  },
  validationFailed: {
    id: 'createSubvectorInline.validationFailed',
    defaultMessage: 'Validation Failed',
  },
  validationMsg: {
    id: 'createSubvectorInline.validationMsg',
    defaultMessage: 'Name, title, vector description, and instructions are required.',
  },
  duplicateName: {
    id: 'createSubvectorInline.duplicateName',
    defaultMessage: 'Duplicate Name',
  },
  duplicateNameMsg: {
    id: 'createSubvectorInline.duplicateNameMsg',
    defaultMessage: 'A subvector named "{name}" already exists. Please use a unique name.',
  },
  createdSuccess: {
    id: 'createSubvectorInline.createdSuccess',
    defaultMessage: 'Subvector created successfully',
  },
  saveFailed: {
    id: 'createSubvectorInline.saveFailed',
    defaultMessage: 'Save Failed',
  },
  saveFailedMsg: {
    id: 'createSubvectorInline.saveFailedMsg',
    defaultMessage: 'Failed to save subvector: {error}',
  },
});

interface CreateSubvectorInlineProps {
  isOpen: boolean;
  onClose: () => void;
  onSubvectorSaved: (subvector: SubvectorFormData) => void;
  existingSubvectors?: SubvectorFormData[];
}

export default function CreateSubvectorInline({
  isOpen,
  onClose,
  onSubvectorSaved,
  existingSubvectors = [],
}: CreateSubvectorInlineProps) {
  const intl = useIntl();
  useEscapeKey(isOpen, onClose);

  const form = useForm({
    defaultValues: {
      title: '',
      description: '',
      instructions: '',
      prompt: '',
      activities: [],
      parameters: [],
      jsonSchema: '',
      subvectors: [],
    },
  });

  const [name, setName] = useState('');
  const [toolDescription, setToolDescription] = useState('');
  const [sequentialWhenRepeated, setSequentialWhenRepeated] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = useCallback(async () => {
    const formValues = form.state.values;

    if (
      !name.trim() ||
      !formValues.title.trim() ||
      !formValues.description.trim() ||
      !formValues.instructions.trim()
    ) {
      toastError({
        title: intl.formatMessage(i18n.validationFailed),
        msg: intl.formatMessage(i18n.validationMsg),
      });
      return;
    }

    const trimmedName = name.trim();
    if (existingSubvectors.some((sr) => sr.name === trimmedName)) {
      toastError({
        title: intl.formatMessage(i18n.duplicateName),
        msg: intl.formatMessage(i18n.duplicateNameMsg, { name: trimmedName }),
      });
      return;
    }

    setIsSaving(true);
    try {
      const vector: vector = {
        version: '1.0.0',
        title: formValues.title.trim(),
        description: formValues.description.trim(),
        instructions: formValues.instructions.trim(),
      };

      const { filePath } = await savevector(vector, null);

      const subvector: SubvectorFormData = {
        name: trimmedName,
        path: filePath,
        description: toolDescription.trim() || undefined,
        sequential_when_repeated: sequentialWhenRepeated,
        values: Object.keys(values).length > 0 ? values : undefined,
      };

      toastSuccess({
        title: formValues.title.trim(),
        msg: intl.formatMessage(i18n.createdSuccess),
      });

      onSubvectorSaved(subvector);
      onClose();
      form.reset();
      setName('');
      setToolDescription('');
      setSequentialWhenRepeated(false);
      setValues({});
    } catch (error) {
      console.error('Failed to save subvector:', error);

      toastError({
        title: intl.formatMessage(i18n.saveFailed),
        msg: intl.formatMessage(i18n.saveFailedMsg, { error: error instanceof Error ? error.message : 'Unknown error' }),
      });
    } finally {
      setIsSaving(false);
    }
  }, [form, name, toolDescription, sequentialWhenRepeated, values, existingSubvectors, onSubvectorSaved, onClose, intl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/50">
      <div className="bg-background-primary border border-borderSubtle rounded-lg w-[90vw] max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-borderSubtle">
          <div>
            <h2 className="text-xl font-medium text-textProminent">{intl.formatMessage(i18n.title)}</h2>
            <p className="text-textSubtle text-sm">
              {intl.formatMessage(i18n.subtitle)}
            </p>
          </div>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="p-2 hover:bg-bgSubtle rounded-lg transition-colors"
            aria-label={intl.formatMessage(i18n.closeModal)}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Name Field */}
          <div>
            <label
              htmlFor="subvector-name"
              className="block text-sm font-medium text-text-standard mb-2"
            >
              {intl.formatMessage(i18n.nameLabel)} <span className="text-text-danger">*</span>
            </label>
            <input
              id="subvector-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 border border-border-subtle rounded-lg bg-background-primary text-text-standard focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder={intl.formatMessage(i18n.namePlaceholder)}
            />
            <p className="text-xs text-text-muted mt-1">
              {intl.formatMessage(i18n.nameHint)}
            </p>
          </div>

          {/* Title Field */}
          <form.Field name="title">
            {(field) => (
              <div>
                <label
                  htmlFor="subvector-title"
                  className="block text-sm font-medium text-text-standard mb-2"
                >
                  {intl.formatMessage(i18n.vectorTitleLabel)} <span className="text-text-danger">*</span>
                </label>
                <input
                  id="subvector-title"
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  className="w-full p-3 border border-border-subtle rounded-lg bg-background-primary text-text-standard focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder={intl.formatMessage(i18n.vectorTitlePlaceholder)}
                />
              </div>
            )}
          </form.Field>

          {/* vector Description Field */}
          <form.Field name="description">
            {(field) => (
              <div>
                <label
                  htmlFor="vector-description"
                  className="block text-sm font-medium text-text-standard mb-2"
                >
                  {intl.formatMessage(i18n.vectorDescriptionLabel)} <span className="text-text-danger">*</span>
                </label>
                <input
                  id="vector-description"
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  className="w-full p-3 border border-border-subtle rounded-lg bg-background-primary text-text-standard focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder={intl.formatMessage(i18n.vectorDescriptionPlaceholder)}
                />
              </div>
            )}
          </form.Field>

          {/* Instructions Field */}
          <form.Field name="instructions">
            {(field) => (
              <div>
                <label
                  htmlFor="subvector-instructions"
                  className="block text-sm font-medium text-text-standard mb-2"
                >
                  {intl.formatMessage(i18n.instructionsLabel)} <span className="text-text-danger">*</span>
                </label>
                <textarea
                  id="subvector-instructions"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  className="w-full p-3 border border-border-subtle rounded-lg bg-background-primary text-text-standard focus:outline-none focus:ring-2 focus:ring-ring resize-none font-mono text-sm"
                  placeholder={intl.formatMessage(i18n.instructionsPlaceholder)}
                  rows={8}
                />
              </div>
            )}
          </form.Field>

          {/* Tool Description Field */}
          <div>
            <label
              htmlFor="tool-description"
              className="block text-sm font-medium text-text-standard mb-2"
            >
              {intl.formatMessage(i18n.toolDescriptionLabel)}
            </label>
            <textarea
              id="tool-description"
              value={toolDescription}
              onChange={(e) => setToolDescription(e.target.value)}
              className="w-full p-3 border border-border-subtle rounded-lg bg-background-primary text-text-standard focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              placeholder={intl.formatMessage(i18n.toolDescriptionPlaceholder)}
              rows={2}
            />
          </div>

          {/* Sequential When Repeated */}
          <div className="flex items-center gap-2">
            <input
              id="subvector-sequential"
              type="checkbox"
              checked={sequentialWhenRepeated}
              onChange={(e) => setSequentialWhenRepeated(e.target.checked)}
              className="w-4 h-4 border-border-subtle rounded focus:ring-2 focus:ring-ring"
            />
            <label htmlFor="subvector-sequential" className="text-sm text-text-standard">
              {intl.formatMessage(i18n.sequentialLabel)}
            </label>
            <span className="text-xs text-text-muted">
              {intl.formatMessage(i18n.sequentialHint)}
            </span>
          </div>

          {/* Pre-configured Values */}
          <div>
            <label className="block text-sm font-medium text-text-standard mb-2">
              {intl.formatMessage(i18n.preconfiguredValues)}
            </label>
            <p className="text-xs text-text-muted mb-3">
              {intl.formatMessage(i18n.preconfiguredValuesHint)}
            </p>
            <KeyValueEditor values={values} onChange={setValues} />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-borderSubtle justify-end">
          <Button onClick={onClose} variant="outline">
            {intl.formatMessage(i18n.cancel)}
          </Button>
          <Button
            onClick={handleSave}
            disabled={
              !name.trim() ||
              !form.state.values.title.trim() ||
              !form.state.values.description.trim() ||
              !form.state.values.instructions.trim() ||
              isSaving
            }
            className="inline-flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {intl.formatMessage(i18n.creating)}
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {intl.formatMessage(i18n.createAndAdd)}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
