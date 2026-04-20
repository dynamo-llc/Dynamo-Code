import { useState } from 'react';
import { Plus, Edit2, Trash2, FilePlus } from 'lucide-react';
import { Button } from '../../ui/button';
import { SubvectorFormData } from './vectorFormSchema';
import SubvectorModal from './SubvectorModal';
import CreateSubvectorInline from './CreateSubvectorInline';
import { toastError } from '../../../toasts';
import { defineMessages, useIntl } from '../../../i18n';

const i18n = defineMessages({
  label: {
    id: 'subvectorEditor.label',
    defaultMessage: 'Subvectors',
  },
  createNew: {
    id: 'subvectorEditor.createNew',
    defaultMessage: 'Create New Subvector',
  },
  addExisting: {
    id: 'subvectorEditor.addExisting',
    defaultMessage: 'Add Existing',
  },
  description: {
    id: 'subvectorEditor.description',
    defaultMessage: 'Subvectors are vectors that can be called as tools during execution. They enable multi-step workflows and reusable components.',
  },
  sequential: {
    id: 'subvectorEditor.sequential',
    defaultMessage: 'Sequential',
  },
  preconfiguredValues: {
    id: 'subvectorEditor.preconfiguredValues',
    defaultMessage: 'Pre-configured values:',
  },
  editSubvector: {
    id: 'subvectorEditor.editSubvector',
    defaultMessage: 'Edit subvector {name}',
  },
  deleteSubvector: {
    id: 'subvectorEditor.deleteSubvector',
    defaultMessage: 'Delete subvector {name}',
  },
  duplicateName: {
    id: 'subvectorEditor.duplicateName',
    defaultMessage: 'Duplicate Name',
  },
  duplicateNameMsg: {
    id: 'subvectorEditor.duplicateNameMsg',
    defaultMessage: 'A subvector named "{name}" already exists. Please use a unique name.',
  },
});

interface SubvectorEditorProps {
  subvectors: SubvectorFormData[];
  onChange: (subvectors: SubvectorFormData[]) => void;
}

export default function SubvectorEditor({ subvectors, onChange }: SubvectorEditorProps) {
  const intl = useIntl();
  const [showModal, setShowModal] = useState(false);
  const [editingSubvector, setEditingSubvector] = useState<SubvectorFormData | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showCreatevectorModal, setShowCreatevectorModal] = useState(false);

  const handleAddSubvector = () => {
    setEditingSubvector(null);
    setEditingIndex(null);
    setShowModal(true);
  };

  const handleCreateNewvector = () => {
    setShowCreatevectorModal(true);
  };

  const handleEditSubvector = (subvector: SubvectorFormData, index: number) => {
    setEditingSubvector(subvector);
    setEditingIndex(index);
    setShowModal(true);
  };

  const handleDeleteSubvector = (index: number) => {
    const newSubvectors = subvectors.filter((_, i) => i !== index);
    onChange(newSubvectors);
  };

  const handleSaveSubvector = (subvector: SubvectorFormData): boolean => {
    const isDuplicate = subvectors.some(
      (sr, i) => sr.name === subvector.name && i !== editingIndex
    );
    if (isDuplicate) {
      toastError({
        title: intl.formatMessage(i18n.duplicateName),
        msg: intl.formatMessage(i18n.duplicateNameMsg, { name: subvector.name }),
      });
      return false;
    }
    if (editingIndex !== null) {
      const newSubvectors = [...subvectors];
      newSubvectors[editingIndex] = subvector;
      onChange(newSubvectors);
    } else {
      onChange([...subvectors, subvector]);
    }
    return true;
  };

  const handleSubvectorSaved = (subvector: SubvectorFormData) => {
    if (subvectors.some((sr) => sr.name === subvector.name)) {
      toastError({
        title: intl.formatMessage(i18n.duplicateName),
        msg: intl.formatMessage(i18n.duplicateNameMsg, { name: subvector.name }),
      });
      return;
    }
    onChange([...subvectors, subvector]);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-md text-textProminent font-bold">{intl.formatMessage(i18n.label)}</label>
        <div className="flex gap-2">
          <Button
            type="button"
            onClick={handleCreateNewvector}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <FilePlus className="w-4 h-4" />
            {intl.formatMessage(i18n.createNew)}
          </Button>
          <Button
            type="button"
            onClick={handleAddSubvector}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {intl.formatMessage(i18n.addExisting)}
          </Button>
        </div>
      </div>

      <p className="text-textSubtle text-sm mb-4">
        {intl.formatMessage(i18n.description)}
      </p>

      {subvectors.length > 0 && (
        <div className="space-y-2">
          {subvectors.map((subvector, index) => (
            <div
              key={subvector.name}
              className="border border-border-subtle rounded-lg p-4 bg-background-default hover:bg-background-muted transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-textProminent">{subvector.name}</h4>
                    {subvector.sequential_when_repeated && (
                      <span className="text-xs px-2 py-0.5 bg-background-info/10 text-text-info rounded">
                        {intl.formatMessage(i18n.sequential)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-muted mb-2">{subvector.path}</p>
                  {subvector.description && (
                    <p className="text-sm text-text-standard mb-2">{subvector.description}</p>
                  )}
                  {subvector.values && Object.keys(subvector.values).length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-text-muted mb-1">{intl.formatMessage(i18n.preconfiguredValues)}</p>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(subvector.values).map(([key, value]) => (
                          <span
                            key={key}
                            className="text-xs px-2 py-1 bg-background-muted border border-border-subtle rounded"
                          >
                            <span className="font-medium">{key}</span>
                            <span className="text-text-muted">: </span>
                            <span className="text-text-standard">{value}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-1 ml-4">
                  <Button
                    type="button"
                    onClick={() => handleEditSubvector(subvector, index)}
                    variant="ghost"
                    size="sm"
                    className="p-2 hover:bg-background-secondary hover:text-text-primary"
                    aria-label={intl.formatMessage(i18n.editSubvector, { name: subvector.name })}
                    title={intl.formatMessage(i18n.editSubvector, { name: subvector.name })}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    onClick={() => handleDeleteSubvector(index)}
                    variant="ghost"
                    size="sm"
                    className="p-2 hover:bg-background-danger/10 hover:text-text-danger"
                    aria-label={intl.formatMessage(i18n.deleteSubvector, { name: subvector.name })}
                    title={intl.formatMessage(i18n.deleteSubvector, { name: subvector.name })}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <SubvectorModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
        }}
        onSave={handleSaveSubvector}
        subvector={editingSubvector}
      />

      <CreateSubvectorInline
        isOpen={showCreatevectorModal}
        onClose={() => {
          setShowCreatevectorModal(false);
        }}
        onSubvectorSaved={handleSubvectorSaved}
        existingSubvectors={subvectors}
      />
    </div>
  );
}
