import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from '@tanstack/react-form';
import { vector, generateDeepLink, Parameter } from '../../vector';
import { Check, ExternalLink, Play, Save, X } from 'lucide-react';
import { Geese } from '../icons/Geese';
import Copy from '../icons/Copy';
import { ExtensionConfig } from '../ConfigContext';
import { Button } from '../ui/button';
import { Z_INDEX } from '../Layout/constants';
import type { Settings } from '../../api';

import { vectorFormFields } from './shared/vectorFormFields';
import { vectorFormData } from './shared/vectorFormSchema';
import { toastSuccess, toastError } from '../../toasts';
import { savevector } from '../../vector/vector_management';
import { errorMessage } from '../../utils/conversionUtils';
import { defineMessages, useIntl } from '../../i18n';

const i18n = defineMessages({
  createVectorTitle: {
    id: 'VectorEditorModal.createVectorTitle',
    defaultMessage: 'Create Vector',
  },
  viewEditVectorTitle: {
    id: 'VectorEditorModal.viewEditVectorTitle',
    defaultMessage: 'View/edit Vector',
  },
  createSubtitle: {
    id: 'VectorEditorModal.createSubtitle',
    defaultMessage: 'Create a new Vector to define agent behavior and capabilities for reusable chat sessions.',
  },
  editSubtitle: {
    id: 'VectorEditorModal.editSubtitle',
    defaultMessage: "You can edit the Vector below to change the agent's behavior in a new session.",
  },
  learnMore: {
    id: 'VectorEditorModal.learnMore',
    defaultMessage: 'Learn more',
  },
  copyLinkDescription: {
    id: 'VectorEditorModal.copyLinkDescription',
    defaultMessage: 'Copy this link to share with friends or paste directly in Chrome to open',
  },
  copied: {
    id: 'VectorEditorModal.copied',
    defaultMessage: 'Copied!',
  },
  copy: {
    id: 'VectorEditorModal.copy',
    defaultMessage: 'Copy',
  },
  generatingDeeplink: {
    id: 'VectorEditorModal.generatingDeeplink',
    defaultMessage: 'Generating deeplink...',
  },
  clickToGenerateDeeplink: {
    id: 'VectorEditorModal.clickToGenerateDeeplink',
    defaultMessage: 'Click to generate deeplink',
  },
  close: {
    id: 'VectorEditorModal.close',
    defaultMessage: 'Close',
  },
  saving: {
    id: 'VectorEditorModal.saving',
    defaultMessage: 'Saving...',
  },
  saveVector: {
    id: 'VectorEditorModal.saveVector',
    defaultMessage: 'Save Vector',
  },
  saveAndRunVector: {
    id: 'VectorEditorModal.saveAndRunVector',
    defaultMessage: 'Save & Run Vector',
  },
  validationFailed: {
    id: 'VectorEditorModal.validationFailed',
    defaultMessage: 'Validation Failed',
  },
  validationMsg: {
    id: 'VectorEditorModal.validationMsg',
    defaultMessage: 'Please fill in all required fields and ensure JSON schema is valid.',
  },
  vectorSavedMsg: {
    id: 'VectorEditorModal.vectorSavedMsg',
    defaultMessage: 'Vector saved successfully',
  },
  saveFailed: {
    id: 'VectorEditorModal.saveFailed',
    defaultMessage: 'Save Failed',
  },
  saveFailedMsg: {
    id: 'VectorEditorModal.saveFailedMsg',
    defaultMessage: 'Failed to save Vector: {error}',
  },
  vectorSavedAndLaunchedMsg: {
    id: 'VectorEditorModal.vectorSavedAndLaunchedMsg',
    defaultMessage: 'Vector saved and launched successfully',
  },
  saveAndRunFailed: {
    id: 'VectorEditorModal.saveAndRunFailed',
    defaultMessage: 'Save and Run Failed',
  },
  saveAndRunFailedMsg: {
    id: 'VectorEditorModal.saveAndRunFailedMsg',
    defaultMessage: 'Failed to save and run Vector: {error}',
  },
});

interface VectorEditorModalProps {
  isOpen: boolean;
  onClose: (wasSaved?: boolean) => void;
  vector?: vector;
  isCreateMode?: boolean;
  vectorId?: string | null;
  onVectorSaved?: (savedVectorId: string) => void;
}

export default function VectorEditorModal({
  isOpen,
  onClose,
  vector,
  isCreateMode = false,
  vectorId,
  onVectorSaved,
}: VectorEditorModalProps) {
  const intl = useIntl();
  const getInitialValues = React.useCallback((): vectorFormData => {
    if (vector) {
      return {
        title: vector.title || '',
        description: vector.description || '',
        instructions: vector.instructions || '',
        prompt: vector.prompt || '',
        activities: vector.activities || [],
        parameters: vector.parameters || [],
        jsonSchema: vector.response?.json_schema
          ? JSON.stringify(vector.response.json_schema, null, 2)
          : '',
        model: vector.settings?.dynamo_model ?? undefined,
        provider: vector.settings?.Dynamo_provider ?? undefined,
        extensions: vector.extensions || undefined,
        subvectors: (vector.sub_vectors || []).map((sr) => ({
          name: sr.name,
          path: sr.path,
          description: sr.description || undefined,
          values: sr.values || undefined,
          sequential_when_repeated: sr.sequential_when_repeated ?? false,
        })),
      };
    }
    return {
      title: '',
      description: '',
      instructions: '',
      prompt: '',
      activities: [],
      parameters: [],
      jsonSchema: '',
      model: undefined,
      provider: undefined,
      extensions: undefined,
      subvectors: [],
    };
  }, [vector]);

  const form = useForm({
    defaultValues: getInitialValues(),
  });

  // Helper functions to get values from form - using state to trigger re-renders
  const [title, setTitle] = useState(form.state.values.title);
  const [description, setDescription] = useState(form.state.values.description);
  const [instructions, setInstructions] = useState(form.state.values.instructions);
  const [prompt, setPrompt] = useState(form.state.values.prompt);
  const [activities, setActivities] = useState(form.state.values.activities);
  const [parameters, setParameters] = useState(form.state.values.parameters);
  const [jsonSchema, setJsonSchema] = useState(form.state.values.jsonSchema);
  const [model, setModel] = useState(form.state.values.model);
  const [provider, setProvider] = useState(form.state.values.provider);
  const [extensions, setExtensions] = useState(form.state.values.extensions);
  const [subvectors, setSubvectors] = useState(form.state.values.subvectors);

  // Subscribe to form changes to update local state
  useEffect(() => {
    return form.store.subscribe(() => {
      setTitle(form.state.values.title);
      setDescription(form.state.values.description);
      setInstructions(form.state.values.instructions);
      setPrompt(form.state.values.prompt);
      setActivities(form.state.values.activities);
      setParameters(form.state.values.parameters);
      setJsonSchema(form.state.values.jsonSchema);
      setModel(form.state.values.model);
      setProvider(form.state.values.provider);
      setExtensions(form.state.values.extensions);
      setSubvectors(form.state.values.subvectors);
    });
  }, [form]);
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Reset form when vector changes
  useEffect(() => {
    if (vector) {
      const newValues = getInitialValues();
      form.reset(newValues);
    }
  }, [vector, form, getInitialValues]);

  const getCurrentvector = useCallback((): vector => {
    // Transform the internal parameters state into the desired output format.
    const formattedParameters = parameters.map((param) => {
      const formattedParam: Parameter = {
        key: param.key,
        input_type: param.input_type || 'string',
        requirement: param.requirement,
        description: param.description,
      };

      // Add the 'default' key ONLY if the parameter is optional and has a default value.
      if (param.requirement === 'optional' && param.default) {
        formattedParam.default = param.default;
      }

      // Add options for select input type
      if (param.input_type === 'select' && param.options) {
        formattedParam.options = param.options.filter((opt) => opt.trim() !== ''); // Filter empty options when saving
      }

      return formattedParam;
    });

    // Parse response schema if provided
    let responseConfig = undefined;
    if (jsonSchema && jsonSchema.trim()) {
      try {
        const parsedSchema = JSON.parse(jsonSchema);
        responseConfig = { json_schema: parsedSchema };
      } catch (error) {
        console.warn('Invalid JSON schema provided:', error);
        // If JSON is invalid, don't include response config
      }
    }

    // Format subvectors for API (convert from form data to API format)
    const formattedSubvectors =
      subvectors.length > 0
        ? subvectors.map((subvector) => ({
            name: subvector.name,
            path: subvector.path,
            description: subvector.description || undefined,
            values:
              subvector.values && Object.keys(subvector.values).length > 0
                ? subvector.values
                : undefined,
            sequential_when_repeated: subvector.sequential_when_repeated,
          }))
        : undefined;

    const cleanedExtensions = extensions?.map(
      (extension: ExtensionConfig & { envs?: unknown; enabled?: boolean }) => {
        const { envs: _envs, enabled: _enabled, ...rest } = extension;
        return rest;
      }
    ) as ExtensionConfig[] | undefined;

    const mergedSettings: Settings = {
      ...(vector?.settings || {}),
    };
    if (model !== undefined) {
      mergedSettings.dynamo_model = model || null;
    } else if ('dynamo_model' in mergedSettings) {
      delete mergedSettings.dynamo_model;
    }
    if (provider !== undefined) {
      mergedSettings.Dynamo_provider = provider || null;
    } else if ('Dynamo_provider' in mergedSettings) {
      delete mergedSettings.Dynamo_provider;
    }
    const settings = Object.values(mergedSettings).some(
      (value) => value !== undefined && value !== null
    )
      ? mergedSettings
      : undefined;

    return {
      ...vector,
      title,
      description,
      instructions,
      activities,
      prompt: prompt || undefined,
      parameters: formattedParameters,
      response: responseConfig,
      sub_vectors: formattedSubvectors,
      extensions: cleanedExtensions,
      settings,
    };
  }, [
    vector,
    title,
    description,
    instructions,
    activities,
    prompt,
    parameters,
    jsonSchema,
    subvectors,
    model,
    provider,
    extensions,
  ]);

  const requiredFieldsAreFilled = () => {
    return title.trim() && description.trim() && (instructions.trim() || (prompt || '').trim());
  };

  const validateForm = () => {
    const basicValidation =
      title.trim() && description.trim() && (instructions.trim() || (prompt || '').trim());

    // If JSON schema is provided, it must be valid
    if (jsonSchema && jsonSchema.trim()) {
      try {
        JSON.parse(jsonSchema);
      } catch {
        return false; // Invalid JSON schema fails validation
      }
    }

    return basicValidation;
  };

  const [deeplink, setDeeplink] = useState('');
  const [isGeneratingDeeplink, setIsGeneratingDeeplink] = useState(false);

  // Generate deeplink whenever vector configuration changes
  useEffect(() => {
    let isCancelled = false;

    const generateLink = async () => {
      if (
        !title.trim() ||
        !description.trim() ||
        (!instructions.trim() && !(prompt || '').trim())
      ) {
        setDeeplink('');
        return;
      }

      setIsGeneratingDeeplink(true);
      try {
        const currentvector = getCurrentvector();
        const link = await generateDeepLink(currentvector);
        if (!isCancelled) {
          setDeeplink(link);
        }
      } catch (error) {
        console.error('Failed to generate deeplink:', error);
        if (!isCancelled) {
          setDeeplink('Error generating deeplink');
        }
      } finally {
        if (!isCancelled) {
          setIsGeneratingDeeplink(false);
        }
      }
    };

    generateLink();

    return () => {
      isCancelled = true;
    };
  }, [
    title,
    description,
    instructions,
    prompt,
    activities,
    parameters,
    jsonSchema,
    subvectors,
    model,
    provider,
    extensions,
    getCurrentvector,
  ]);

  const handleCopy = () => {
    if (!deeplink || isGeneratingDeeplink || deeplink === 'Error generating deeplink') {
      return;
    }

    navigator.clipboard
      .writeText(deeplink)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => {
        console.error('Failed to copy the text:', err);
      });
  };

  const handleSavevectorClick = async () => {
    if (!validateForm()) {
      toastError({
        title: intl.formatMessage(i18n.validationFailed),
        msg: intl.formatMessage(i18n.validationMsg),
      });
      return;
    }

    setIsSaving(true);
    try {
      const vector = getCurrentvector();

      const { id: savedvectorId } = await savevector(vector, vectorId);

      if (onvectorSaved) {
        onvectorSaved(savedvectorId);
      }

      onClose(true);

      toastSuccess({
        title: (vector.title || '').trim(),
        msg: intl.formatMessage(i18n.vectorSavedMsg),
      });
    } catch (error) {
      console.error('Failed to save vector:', error);

      toastError({
        title: intl.formatMessage(i18n.saveFailed),
        msg: intl.formatMessage(i18n.saveFailedMsg, { error: errorMessage(error, 'Unknown error') }),
        traceback: errorMessage(error),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndRunvectorClick = async () => {
    if (!validateForm()) {
      toastError({
        title: intl.formatMessage(i18n.validationFailed),
        msg: intl.formatMessage(i18n.validationMsg),
      });
      return;
    }

    setIsSaving(true);
    try {
      const vector = getCurrentvector();

      const { id: savedId } = await savevector(vector, vectorId);

      onClose(true);

      window.electron.createChatWindow({ vectorId: savedId });

      toastSuccess({
        title: vector.title,
        msg: intl.formatMessage(i18n.vectorSavedAndLaunchedMsg),
      });
    } catch (error) {
      console.error('Failed to save and run vector:', error);

      toastError({
        title: intl.formatMessage(i18n.saveAndRunFailed),
        msg: intl.formatMessage(i18n.saveAndRunFailedMsg, { error: errorMessage(error, 'Unknown error') }),
        traceback: errorMessage(error),
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" style={{ zIndex: Z_INDEX.OVERLAY + 10 }}>
      <div className="glass-dark rounded-[2.5rem] w-[90vw] max-w-5xl h-[85vh] flex flex-col overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border-white/10">
        {/* Header */}
        <div className="relative flex items-center justify-between p-8 border-b border-white/5 overflow-hidden group">
          {/* Neural Matrix Header Backdrop */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(232,121,249,0.2) 1px, transparent 0)', backgroundSize: '30px 30px' }} />
          <div className="absolute -left-20 -top-20 w-64 h-64 bg-fuchsia-500/10 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

          <div className="relative flex items-center gap-6">
            <div className="w-16 h-16 bg-white/5 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/10 shadow-fuchsia-500/20 neural-glow">
              <Geese className="w-10 h-10 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-fuchsia-400 opacity-80">Neural Configuration Alpha</span>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              </div>
              <h1 className="text-3xl font-light tracking-tight text-white">
                {isCreateMode ? intl.formatMessage(i18n.createVectorTitle) : intl.formatMessage(i18n.viewEditVectorTitle)}
              </h1>
            </div>
          </div>
              <p className="text-text-secondary text-sm">
                {isCreateMode
                  ? intl.formatMessage(i18n.createSubtitle)
                  : intl.formatMessage(i18n.editSubtitle)}{' '}
                <a
                  href="https://Dynamo-docs.ai/docs/guides/vectors/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-500 hover:text-blue-600 hover:underline"
                >
                  {intl.formatMessage(i18n.learnMore)}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </p>
            </div>
          </div>
          <Button
            onClick={() => onClose(false)}
            variant="ghost"
            size="sm"
            className="p-2 hover:bg-background-secondary rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-10 py-8 no-scrollbar bg-white/[0.02]">
          <vectorFormFields form={form} />

          {/* Deep Link Display */}
          {requiredFieldsAreFilled() && (
            <div className="w-full p-4 bg-background-secondary rounded-lg mt-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-text-secondary">
                  {intl.formatMessage(i18n.copyLinkDescription)}
                </div>
                <Button
                  onClick={handleCopy}
                  variant="ghost"
                  size="sm"
                  disabled={
                    !deeplink || isGeneratingDeeplink || deeplink === 'Error generating deeplink'
                  }
                  className="ml-4 p-2 hover:bg-background-primary rounded-lg transition-colors flex items-center disabled:opacity-50 disabled:hover:bg-transparent"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-iconSubtle" />
                  )}
                  <span className="ml-1 text-sm text-text-secondary">
                    {copied ? intl.formatMessage(i18n.copied) : intl.formatMessage(i18n.copy)}
                  </span>
                </Button>
              </div>
              <div
                onClick={handleCopy}
                className="text-sm truncate font-mono cursor-pointer text-text-primary"
              >
                {isGeneratingDeeplink
                  ? intl.formatMessage(i18n.generatingDeeplink)
                  : deeplink || intl.formatMessage(i18n.clickToGenerateDeeplink)}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-8 border-t border-white/5 bg-black/20">
          <Button
            onClick={() => onClose(false)}
            variant="ghost"
            className="px-6 py-2 text-white/50 hover:text-white rounded-xl hover:bg-white/5 transition-all"
          >
            {intl.formatMessage(i18n.close)}
          </Button>

          <div className="flex gap-4">
            <Button
              onClick={handleSavevectorClick}
              disabled={!requiredFieldsAreFilled() || isSaving}
              variant="outline"
              size="default"
              className="inline-flex items-center justify-center gap-2 px-6 py-2 glass-dark border-white/10 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/5 transition-all"
            >
              <Save className="w-4 h-4 text-fuchsia-400" />
              <span className="text-white/80">{isSaving ? intl.formatMessage(i18n.saving) : intl.formatMessage(i18n.saveVector)}</span>
            </Button>
            <Button
              onClick={handleSaveAndRunvectorClick}
              disabled={!requiredFieldsAreFilled() || isSaving}
              variant="default"
              size="default"
              className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-fuchsia-500 hover:bg-fuchsia-600 text-white border-0 shadow-[0_0_20px_rgba(232,121,249,0.3)] hover:shadow-[0_0_30px_rgba(232,121,249,0.5)] transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              {isSaving ? intl.formatMessage(i18n.saving) : intl.formatMessage(i18n.saveAndRunVector)}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

