import { useState, useEffect } from 'react';
import { Button } from '../../ui/button';
import { Check } from '../../icons';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { errorMessage } from '../../../utils/conversionUtils';
import { defineMessages, useIntl } from '../../../i18n';

const i18n = defineMessages({
  dialogTitle: {
    id: 'DynamohintsModal.dialogTitle',
    defaultMessage: 'Configure Project Hints (.Dynamohints)',
  },
  dialogDescription: {
    id: 'DynamohintsModal.dialogDescription',
    defaultMessage:
      'Provide additional context about your project to improve communication with Dynamo',
  },
  helpText1: {
    id: 'DynamohintsModal.helpText1',
    defaultMessage:
      '.Dynamohints is a text file used to provide additional context about your project and improve the communication with Dynamo.',
  },
  helpText2: {
    id: 'DynamohintsModal.helpText2',
    defaultMessage:
      "Please make sure {bold} extension is enabled in the extensions page. This extension is required to use .Dynamohints. You'll need to restart your session for .Dynamohints updates to take effect.",
  },
  helpText3: {
    id: 'DynamohintsModal.helpText3',
    defaultMessage: 'See {link} for more information.',
  },
  helpTextLink: {
    id: 'DynamohintsModal.helpTextLink',
    defaultMessage: 'using .Dynamohints',
  },
  errorReading: {
    id: 'DynamohintsModal.errorReading',
    defaultMessage: 'Error reading .Dynamohints file: {error}',
  },
  fileFound: {
    id: 'DynamohintsModal.fileFound',
    defaultMessage: '.Dynamohints file found at: {filePath}',
  },
  fileCreating: {
    id: 'DynamohintsModal.fileCreating',
    defaultMessage: 'Creating new .Dynamohints file at: {filePath}',
  },
  placeholder: {
    id: 'DynamohintsModal.placeholder',
    defaultMessage: 'Enter project hints here...',
  },
  savedSuccessfully: {
    id: 'DynamohintsModal.savedSuccessfully',
    defaultMessage: 'Saved successfully',
  },
  close: {
    id: 'DynamohintsModal.close',
    defaultMessage: 'Close',
  },
  saving: {
    id: 'DynamohintsModal.saving',
    defaultMessage: 'Saving...',
  },
  save: {
    id: 'DynamohintsModal.save',
    defaultMessage: 'Save',
  },
  failedToAccess: {
    id: 'DynamohintsModal.failedToAccess',
    defaultMessage: 'Failed to access .Dynamohints file',
  },
  failedToSave: {
    id: 'DynamohintsModal.failedToSave',
    defaultMessage: 'Failed to save .Dynamohints file',
  },
  developer: {
    id: 'DynamohintsModal.developer',
    defaultMessage: 'Developer',
  },
});

const HelpText = () => {
  const intl = useIntl();

  return (
    <div className="text-sm flex-col space-y-4 text-text-secondary">
      <p>{intl.formatMessage(i18n.helpText1)}</p>
      <p>
        {intl.formatMessage(i18n.helpText2, {
          bold: <span className="font-bold">{intl.formatMessage(i18n.developer)}</span>,
        })}
      </p>
      <p>
        {intl.formatMessage(i18n.helpText3, {
          link: (
            <Button
              variant="link"
              className="text-blue-500 hover:text-blue-600 p-0 h-auto"
              onClick={() =>
                window.open(
                  'https://Dynamo-docs.ai/docs/guides/using-Dynamohints/',
                  '_blank'
                )
              }
            >
              {intl.formatMessage(i18n.helpTextLink)}
            </Button>
          ),
        })}
      </p>
    </div>
  );
};

const ErrorDisplay = ({ error }: { error: Error }) => {
  const intl = useIntl();

  return (
    <div className="text-sm text-text-secondary">
      <div className="text-red-600">
        {intl.formatMessage(i18n.errorReading, { error: errorMessage(error) })}
      </div>
    </div>
  );
};

const FileInfo = ({ filePath, found }: { filePath: string; found: boolean }) => {
  const intl = useIntl();

  return (
    <div className="text-sm font-medium mb-2">
      {found ? (
        <div className="text-green-600">
          <Check className="w-4 h-4 inline-block" />{' '}
          {intl.formatMessage(i18n.fileFound, { filePath })}
        </div>
      ) : (
        <div>{intl.formatMessage(i18n.fileCreating, { filePath })}</div>
      )}
    </div>
  );
};

const getDynamohintsFile = async (filePath: string) => await window.electron.readFile(filePath);

interface DynamohintsModalProps {
  directory: string;
  setIsDynamohintsModalOpen: (isOpen: boolean) => void;
}

export const DynamohintsModal = ({ directory, setIsDynamohintsModalOpen }: DynamohintsModalProps) => {
  const intl = useIntl();
  const DynamohintsFilePath = `${directory}/.Dynamohints`;
  const [DynamohintsFile, setDynamohintsFile] = useState<string>('');
  const [DynamohintsFileFound, setDynamohintsFileFound] = useState<boolean>(false);
  const [DynamohintsFileReadError, setDynamohintsFileReadError] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const fetchDynamohintsFile = async () => {
      try {
        const { file, error, found } = await getDynamohintsFile(DynamohintsFilePath);
        setDynamohintsFile(file);
        setDynamohintsFileFound(found);
        setDynamohintsFileReadError(found && error ? error : '');
      } catch (error) {
        console.error('Error fetching .Dynamohints file:', error);
        setDynamohintsFileReadError(intl.formatMessage(i18n.failedToAccess));
      }
    };
    if (directory) fetchDynamohintsFile();
  }, [directory, DynamohintsFilePath, intl]);

  const writeFile = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await window.electron.writeFile(DynamohintsFilePath, DynamohintsFile);
      setSaveSuccess(true);
      setDynamohintsFileFound(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error writing .Dynamohints file:', error);
      setDynamohintsFileReadError(intl.formatMessage(i18n.failedToSave));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => setIsDynamohintsModalOpen(open)}>
      <DialogContent className="w-[80vw] max-w-[80vw] sm:max-w-[80vw] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{intl.formatMessage(i18n.dialogTitle)}</DialogTitle>
          <DialogDescription>{intl.formatMessage(i18n.dialogDescription)}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-2 pb-4">
          <HelpText />

          <div>
            {DynamohintsFileReadError ? (
              <ErrorDisplay error={new Error(DynamohintsFileReadError)} />
            ) : (
              <div className="space-y-2">
                <FileInfo filePath={DynamohintsFilePath} found={DynamohintsFileFound} />
                <textarea
                  value={DynamohintsFile}
                  className="w-full h-80 border rounded-md p-2 text-sm resize-none bg-background-primary text-text-primary border-border-primary focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onChange={(event) => setDynamohintsFile(event.target.value)}
                  placeholder={intl.formatMessage(i18n.placeholder)}
                />
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          {saveSuccess && (
            <span className="text-green-600 text-sm flex items-center gap-1 mr-auto">
              <Check className="w-4 h-4" />
              {intl.formatMessage(i18n.savedSuccessfully)}
            </span>
          )}
          <Button variant="outline" onClick={() => setIsDynamohintsModalOpen(false)}>
            {intl.formatMessage(i18n.close)}
          </Button>
          <Button onClick={writeFile} disabled={isSaving}>
            {isSaving ? intl.formatMessage(i18n.saving) : intl.formatMessage(i18n.save)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

