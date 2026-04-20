import { useState, useEffect, useMemo } from 'react';
import { listSavedvectors, convertToLocaleDateString } from '../../vector/vector_management';
import {
  FileText,
  Edit,
  Trash2,
  Play,
  Calendar,
  AlertCircle,
  Link,
  Clock,
  Terminal,
  ExternalLink,
  Share2,
  Copy,
  Download,
} from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { MainPanelLayout } from '../Layout/MainPanelLayout';
import { toastSuccess, toastError } from '../../toasts';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import {
  deletevector,
  vectorManifest,
  startAgent,
  schedulevector,
  setvectorSlashCommand,
  vectorToYaml,
} from '../../api';
import ImportVectorForm, { ImportVectorButton } from './ImportVectorForm';
import VectorEditorModal from './VectorEditorModal';
import { generateDeepLink } from '../../vector';
import { useNavigation } from '../../hooks/useNavigation';
import { CronPicker } from '../schedule/CronPicker';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { SearchView } from '../conversation/SearchView';
import cronstrue from 'cronstrue';
import { getInitialWorkingDir } from '../../utils/workingDir';
import {
  trackvectorDeleted,
  trackvectorStarted,
  trackvectorDeeplinkCopied,
  trackvectorYamlCopied,
  trackvectorExportedToFile,
  trackvectorScheduled,
  trackvectorSlashCommandSet,
  getErrorType,
} from '../../utils/analytics';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '../ui/dropdown-menu';
import { getSearchShortcutText } from '../../utils/keyboardShortcuts';
import { errorMessage } from '../../utils/conversionUtils';
import { AppEvents } from '../../constants/events';
import { defineMessages, useIntl } from '../../i18n';

const i18n = defineMessages({
  deleteVectorTitle: {
    id: 'VectorsView.deleteVectorTitle',
    defaultMessage: 'Delete Vector',
  },
  deleteVectorConfirm: {
    id: 'VectorsView.deleteVectorConfirm',
    defaultMessage: 'Are you sure you want to delete "{title}"?',
  },
  deleteVectorDetail: {
    id: 'VectorsView.deleteVectorDetail',
    defaultMessage: 'Vector file will be deleted.',
  },
  vectorDeletedSuccess: {
    id: 'VectorsView.vectorDeletedSuccess',
    defaultMessage: 'Vector deleted successfully',
  },
  deeplinkCopiedTitle: {
    id: 'VectorsView.deeplinkCopiedTitle',
    defaultMessage: 'Deeplink copied',
  },
  deeplinkCopiedMsg: {
    id: 'VectorsView.deeplinkCopiedMsg',
    defaultMessage: 'Vector deeplink has been copied to clipboard',
  },
  copyFailedTitle: {
    id: 'VectorsView.copyFailedTitle',
    defaultMessage: 'Copy failed',
  },
  copyDeeplinkFailedMsg: {
    id: 'VectorsView.copyDeeplinkFailedMsg',
    defaultMessage: 'Failed to copy deeplink to clipboard',
  },
  yamlCopiedTitle: {
    id: 'VectorsView.yamlCopiedTitle',
    defaultMessage: 'YAML copied',
  },
  yamlCopiedMsg: {
    id: 'VectorsView.yamlCopiedMsg',
    defaultMessage: 'Vector YAML has been copied to clipboard',
  },
  copyYamlFailedMsg: {
    id: 'VectorsView.copyYamlFailedMsg',
    defaultMessage: 'Failed to copy Vector YAML to clipboard',
  },
  exportVectorDialogTitle: {
    id: 'VectorsView.exportVectorDialogTitle',
    defaultMessage: 'Export Vector',
  },
  yamlFiles: {
    id: 'VectorsView.yamlFiles',
    defaultMessage: 'YAML Files',
  },
  allFiles: {
    id: 'VectorsView.allFiles',
    defaultMessage: 'All Files',
  },
  vectorExportedTitle: {
    id: 'VectorsView.vectorExportedTitle',
    defaultMessage: 'Vector exported',
  },
  vectorExportedMsg: {
    id: 'VectorsView.vectorExportedMsg',
    defaultMessage: 'Vector saved to {filePath}',
  },
  exportFailedTitle: {
    id: 'VectorsView.exportFailedTitle',
    defaultMessage: 'Export failed',
  },
  exportFailedMsg: {
    id: 'VectorsView.exportFailedMsg',
    defaultMessage: 'Failed to export Vector to file',
  },
  scheduleSavedTitle: {
    id: 'VectorsView.scheduleSavedTitle',
    defaultMessage: 'Schedule saved',
  },
  scheduleSavedMsg: {
    id: 'VectorsView.scheduleSavedMsg',
    defaultMessage: 'Vector will run {schedule}',
  },
  scheduleRemovedTitle: {
    id: 'VectorsView.scheduleRemovedTitle',
    defaultMessage: 'Schedule removed',
  },
  scheduleRemovedMsg: {
    id: 'VectorsView.scheduleRemovedMsg',
    defaultMessage: 'Vector will no longer run automatically',
  },
  slashCommandSavedTitle: {
    id: 'VectorsView.slashCommandSavedTitle',
    defaultMessage: 'Slash command saved',
  },
  slashCommandSavedMsg: {
    id: 'VectorsView.slashCommandSavedMsg',
    defaultMessage: 'Use /{command} to run this Vector',
  },
  slashCommandRemovedTitle: {
    id: 'VectorsView.slashCommandRemovedTitle',
    defaultMessage: 'Slash command removed',
  },
  slashCommandRemovedMsg: {
    id: 'VectorsView.slashCommandRemovedMsg',
    defaultMessage: 'Vector slash command has been removed',
  },
  runs: {
    id: 'VectorsView.runs',
    defaultMessage: 'Runs {schedule}',
  },
  editSlashCommand: {
    id: 'VectorsView.editSlashCommand',
    defaultMessage: 'Edit slash command',
  },
  addSlashCommand: {
    id: 'VectorsView.addSlashCommand',
    defaultMessage: 'Add slash command',
  },
  useVector: {
    id: 'VectorsView.useVector',
    defaultMessage: 'Use Vector',
  },
  openInNewWindow: {
    id: 'VectorsView.openInNewWindow',
    defaultMessage: 'Open in new window',
  },
  editVector: {
    id: 'VectorsView.editVector',
    defaultMessage: 'Edit Vector',
  },
  shareVector: {
    id: 'VectorsView.shareVector',
    defaultMessage: 'Share Vector',
  },
  copyDeeplink: {
    id: 'VectorsView.copyDeeplink',
    defaultMessage: 'Copy Deeplink',
  },
  copyYaml: {
    id: 'VectorsView.copyYaml',
    defaultMessage: 'Copy YAML',
  },
  exportToFile: {
    id: 'VectorsView.exportToFile',
    defaultMessage: 'Export to File',
  },
  editSchedule: {
    id: 'VectorsView.editSchedule',
    defaultMessage: 'Edit schedule',
  },
  addSchedule: {
    id: 'VectorsView.addSchedule',
    defaultMessage: 'Add schedule',
  },
  deleteVector: {
    id: 'VectorsView.deleteVector',
    defaultMessage: 'Delete Vector',
  },
  errorLoadingVectors: {
    id: 'VectorsView.errorLoadingVectors',
    defaultMessage: 'Error Loading Vectors',
  },
  tryAgain: {
    id: 'VectorsView.tryAgain',
    defaultMessage: 'Try Again',
  },
  noSavedVectors: {
    id: 'VectorsView.noSavedVectors',
    defaultMessage: 'No saved Vectors',
  },
  noSavedVectorsDescription: {
    id: 'VectorsView.noSavedVectorsDescription',
    defaultMessage: 'Vectors saved from chats will show up here.',
  },
  noMatchingVectors: {
    id: 'VectorsView.noMatchingVectors',
    defaultMessage: 'No matching Vectors found',
  },
  adjustSearchTerms: {
    id: 'VectorsView.adjustSearchTerms',
    defaultMessage: 'Try adjusting your search terms',
  },
  vectorsTitle: {
    id: 'VectorsView.vectorsTitle',
    defaultMessage: 'Vectors',
  },
  createVector: {
    id: 'VectorsView.createVector',
    defaultMessage: 'Create Vector',
  },
  vectorsDescription: {
    id: 'VectorsView.vectorsDescription',
    defaultMessage: 'View and manage your saved Vectors to quickly start new sessions with predefined configurations. {shortcut} to search.',
  },
  searchVectorsPlaceholder: {
    id: 'VectorsView.searchVectorsPlaceholder',
    defaultMessage: 'Search Vectors...',
  },
  scheduleDialogTitle: {
    id: 'VectorsView.scheduleDialogTitle',
    defaultMessage: '{action} Schedule',
  },
  removeSchedule: {
    id: 'VectorsView.removeSchedule',
    defaultMessage: 'Remove Schedule',
  },
  cancel: {
    id: 'VectorsView.cancel',
    defaultMessage: 'Cancel',
  },
  save: {
    id: 'VectorsView.save',
    defaultMessage: 'Save',
  },
  slashCommandTitle: {
    id: 'VectorsView.slashCommandTitle',
    defaultMessage: 'Slash Command',
  },
  slashCommandDescription: {
    id: 'VectorsView.slashCommandDescription',
    defaultMessage: 'Set a slash command to quickly run this Vector from any chat',
  },
  slashCommandPlaceholder: {
    id: 'VectorsView.slashCommandPlaceholder',
    defaultMessage: 'command-name',
  },
  slashCommandUsageHint: {
    id: 'VectorsView.slashCommandUsageHint',
    defaultMessage: 'Use /{command} in any chat to run this Vector',
  },
  remove: {
    id: 'VectorsView.remove',
    defaultMessage: 'Remove',
  },
});

export default function VectorsView() {
  const intl = useIntl();
  const setView = useNavigation();
  const [savedvectors, setSavedvectors] = useState<vectorManifest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedvector, setSelectedvector] = useState<vectorManifest | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showContent, setShowContent] = useState(false);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);

  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [schedulevectorManifest, setSchedulevectorManifest] = useState<vectorManifest | null>(null);
  const [scheduleCron, setScheduleCron] = useState<string>('');

  const [showSlashCommandDialog, setShowSlashCommandDialog] = useState(false);
  const [slashCommandvectorManifest, setSlashCommandvectorManifest] =
    useState<vectorManifest | null>(null);
  const [slashCommand, setSlashCommand] = useState<string>('');
  const [scheduleValid, setScheduleIsValid] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredvectors = useMemo(() => {
    if (!searchTerm) return savedvectors;

    const searchLower = searchTerm.toLowerCase();
    return savedvectors.filter((vectorManifest) => {
      const { vector, slash_command } = vectorManifest;
      const title = vector.title?.toLowerCase() || '';
      const description = vector.description?.toLowerCase() || '';
      const slashCmd = slash_command?.toLowerCase() || '';

      return (
        title.includes(searchLower) ||
        description.includes(searchLower) ||
        slashCmd.includes(searchLower)
      );
    });
  }, [savedvectors, searchTerm]);

  useEffect(() => {
    loadSavedvectors();
  }, []);

  useEscapeKey(showEditor, () => setShowEditor(false));

  useEffect(() => {
    if (!loading && showSkeleton) {
      const timer = setTimeout(() => {
        setShowSkeleton(false);
        setTimeout(() => {
          setShowContent(true);
        }, 50);
      }, 300);

      return () => clearTimeout(timer);
    }
    return () => void 0;
  }, [loading, showSkeleton]);

  const loadSavedvectors = async () => {
    try {
      setLoading(true);
      setShowSkeleton(true);
      setShowContent(false);
      setError(null);
      const vectorManifestResponses = await listSavedvectors();
      setSavedvectors(vectorManifestResponses);
    } catch (err) {
      setError(errorMessage(err, 'Failed to load vectors'));
      console.error('Failed to load saved vectors:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartvectorChat = async (vectorId: string) => {
    try {
      const newAgent = await startAgent({
        body: {
          working_dir: getInitialWorkingDir(),
          vector_id: vectorId,
        },
        throwOnError: true,
      });
      const session = newAgent.data;
      trackvectorStarted(true, undefined, false);

      window.dispatchEvent(new CustomEvent(AppEvents.SESSION_CREATED, { detail: { session } }));

      setView('pair', {
        disableAnimation: true,
        resumeSessionId: session.id,
        initialMessage: session.vector?.prompt
          ? { msg: session.vector.prompt, images: [] }
          : undefined,
      });
    } catch (error) {
      console.error('Failed to load vector:', error);
      const errorMsg = errorMessage(error, 'Failed to load vector');
      trackvectorStarted(false, getErrorType(error), false);
      setError(errorMsg);
    }
  };

  const handleStartvectorChatInNewWindow = async (vectorId: string) => {
    try {
      window.electron.createChatWindow({
        dir: getInitialWorkingDir(),
        viewType: 'pair',
        vectorId,
      });
      trackvectorStarted(true, undefined, true);
    } catch (error) {
      console.error('Failed to open vector in new window:', error);
      trackvectorStarted(false, getErrorType(error), true);
    }
  };

  const handleDeletevector = async (vectorManifest: vectorManifest) => {
    const result = await window.electron.showMessageBox({
      type: 'warning',
      buttons: [intl.formatMessage(i18n.cancel), 'Delete'],
      defaultId: 0,
      title: intl.formatMessage(i18n.deletevectorTitle),
      message: intl.formatMessage(i18n.deletevectorConfirm, { title: vectorManifest.vector.title }),
      detail: intl.formatMessage(i18n.deletevectorDetail),
    });

    if (result.response !== 1) {
      return;
    }

    try {
      await deletevector({ body: { id: vectorManifest.id } });
      trackvectorDeleted(true);
      await loadSavedvectors();
      toastSuccess({
        title: vectorManifest.vector.title,
        msg: intl.formatMessage(i18n.vectorDeletedSuccess),
      });
    } catch (err) {
      console.error('Failed to delete vector:', err);
      const errorMsg = errorMessage(err, 'Failed to delete vector');
      trackvectorDeleted(false, getErrorType(err));
      setError(errorMsg);
    }
  };

  const handleEditvector = async (vectorManifest: vectorManifest) => {
    setSelectedvector(vectorManifest);
    setShowEditor(true);
  };

  const handleEditorClose = (wasSaved?: boolean) => {
    setShowEditor(false);
    setSelectedvector(null);
    if (wasSaved) {
      loadSavedvectors();
    }
  };

  const handleCopyDeeplink = async (vectorManifest: vectorManifest) => {
    try {
      const deeplink = await generateDeepLink(vectorManifest.vector);
      await navigator.clipboard.writeText(deeplink);
      trackvectorDeeplinkCopied(true);
      toastSuccess({
        title: intl.formatMessage(i18n.deeplinkCopiedTitle),
        msg: intl.formatMessage(i18n.deeplinkCopiedMsg),
      });
    } catch (error) {
      console.error('Failed to copy deeplink:', error);
      trackvectorDeeplinkCopied(false, getErrorType(error));
      toastError({
        title: intl.formatMessage(i18n.copyFailedTitle),
        msg: intl.formatMessage(i18n.copyDeeplinkFailedMsg),
      });
    }
  };

  const handleCopyYaml = async (vectorManifest: vectorManifest) => {
    try {
      const response = await vectorToYaml({
        body: { vector: vectorManifest.vector },
        throwOnError: true,
      });

      if (!response.data?.yaml) {
        throw new Error('No YAML data returned from API');
      }

      await navigator.clipboard.writeText(response.data.yaml);
      trackvectorYamlCopied(true);
      toastSuccess({
        title: intl.formatMessage(i18n.yamlCopiedTitle),
        msg: intl.formatMessage(i18n.yamlCopiedMsg),
      });
    } catch (error) {
      console.error('Failed to copy YAML:', error);
      trackvectorYamlCopied(false, getErrorType(error));
      toastError({
        title: intl.formatMessage(i18n.copyFailedTitle),
        msg: intl.formatMessage(i18n.copyYamlFailedMsg),
      });
    }
  };

  const handleExportFile = async (vectorManifest: vectorManifest) => {
    try {
      const response = await vectorToYaml({
        body: { vector: vectorManifest.vector },
        throwOnError: true,
      });

      if (!response.data?.yaml) {
        throw new Error('No YAML data returned from API');
      }

      const sanitizedTitle = (vectorManifest.vector.title || 'vector')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const filename = `${sanitizedTitle}.yaml`;

      const result = await window.electron.showSaveDialog({
        title: intl.formatMessage(i18n.exportvectorDialogTitle),
        defaultPath: filename,
        filters: [
          { name: intl.formatMessage(i18n.yamlFiles), extensions: ['yaml', 'yml'] },
          { name: intl.formatMessage(i18n.allFiles), extensions: ['*'] },
        ],
      });

      if (!result.canceled && result.filePath) {
        await window.electron.writeFile(result.filePath, response.data.yaml);
        trackvectorExportedToFile(true);
        toastSuccess({
          title: intl.formatMessage(i18n.vectorExportedTitle),
          msg: intl.formatMessage(i18n.vectorExportedMsg, { filePath: result.filePath }),
        });
      }
    } catch (error) {
      console.error('Failed to export vector:', error);
      trackvectorExportedToFile(false, getErrorType(error));
      toastError({
        title: intl.formatMessage(i18n.exportFailedTitle),
        msg: intl.formatMessage(i18n.exportFailedMsg),
      });
    }
  };

  const handleOpenScheduleDialog = (vectorManifest: vectorManifest) => {
    setSchedulevectorManifest(vectorManifest);
    setScheduleCron(vectorManifest.schedule_cron || '0 0 14 * * *');
    setShowScheduleDialog(true);
  };

  const handleSaveSchedule = async () => {
    if (!schedulevectorManifest) return;

    const action = schedulevectorManifest.schedule_cron ? 'edit' : 'add';

    try {
      await schedulevector({
        body: {
          id: schedulevectorManifest.id,
          cron_schedule: scheduleCron,
        },
      });

      trackvectorScheduled(true, action);
      toastSuccess({
        title: intl.formatMessage(i18n.scheduleSavedTitle),
        msg: intl.formatMessage(i18n.scheduleSavedMsg, { schedule: getReadableCron(scheduleCron) }),
      });

      setShowScheduleDialog(false);
      setSchedulevectorManifest(null);
      await loadSavedvectors();
    } catch (error) {
      console.error('Failed to save schedule:', error);
      const errorMsg = errorMessage(error, 'Failed to save schedule');
      trackvectorScheduled(false, action, getErrorType(error));
      setError(errorMsg);
    }
  };

  const handleRemoveSchedule = async () => {
    if (!schedulevectorManifest) return;

    try {
      await schedulevector({
        body: {
          id: schedulevectorManifest.id,
          cron_schedule: null,
        },
      });

      trackvectorScheduled(true, 'remove');
      toastSuccess({
        title: intl.formatMessage(i18n.scheduleRemovedTitle),
        msg: intl.formatMessage(i18n.scheduleRemovedMsg),
      });

      setShowScheduleDialog(false);
      setSchedulevectorManifest(null);
      await loadSavedvectors();
    } catch (error) {
      console.error('Failed to remove schedule:', error);
      const errorMsg = errorMessage(error, 'Failed to remove schedule');
      trackvectorScheduled(false, 'remove', getErrorType(error));
      setError(errorMsg);
    }
  };

  const handleOpenSlashCommandDialog = (vectorManifest: vectorManifest) => {
    setSlashCommandvectorManifest(vectorManifest);
    setSlashCommand(vectorManifest.slash_command || '');
    setShowSlashCommandDialog(true);
  };

  const handleSaveSlashCommand = async () => {
    if (!slashCommandvectorManifest) return;

    const action = slashCommand
      ? slashCommandvectorManifest.slash_command
        ? 'edit'
        : 'add'
      : 'remove';

    try {
      await setvectorSlashCommand({
        body: {
          id: slashCommandvectorManifest.id,
          slash_command: slashCommand || null,
        },
      });

      trackvectorSlashCommandSet(true, action);
      toastSuccess({
        title: intl.formatMessage(i18n.slashCommandSavedTitle),
        msg: slashCommand ? intl.formatMessage(i18n.slashCommandSavedMsg, { command: slashCommand }) : intl.formatMessage(i18n.slashCommandRemovedMsg),
      });

      setShowSlashCommandDialog(false);
      setSlashCommandvectorManifest(null);
      await loadSavedvectors();
    } catch (error) {
      console.error('Failed to save slash command:', error);
      const errorMsg = errorMessage(error, 'Failed to save slash command');
      trackvectorSlashCommandSet(false, action, getErrorType(error));
      setError(errorMsg);
    }
  };

  const handleRemoveSlashCommand = async () => {
    if (!slashCommandvectorManifest) return;

    try {
      await setvectorSlashCommand({
        body: {
          id: slashCommandvectorManifest.id,
          slash_command: null,
        },
      });

      trackvectorSlashCommandSet(true, 'remove');
      toastSuccess({
        title: intl.formatMessage(i18n.slashCommandRemovedTitle),
        msg: intl.formatMessage(i18n.slashCommandRemovedMsg),
      });

      setShowSlashCommandDialog(false);
      setSlashCommandvectorManifest(null);
      await loadSavedvectors();
    } catch (error) {
      console.error('Failed to remove slash command:', error);
      const errorMsg = errorMessage(error, 'Failed to remove slash command');
      trackvectorSlashCommandSet(false, 'remove', getErrorType(error));
      setError(errorMsg);
    }
  };

  const getReadableCron = (cron: string): string => {
    try {
      const cronWithoutSeconds = cron.split(' ').slice(1).join(' ');
      return cronstrue.toString(cronWithoutSeconds).toLowerCase();
    } catch {
      return cron;
    }
  };

  const vectorItem = ({
    vectorManifestResponse,
    vectorManifestResponse: { vector, last_modified: lastModified, schedule_cron, slash_command },
  }: {
    vectorManifestResponse: vectorManifest;
  }) => (
    <Card className="group relative py-4 px-6 mb-4 bg-white/5 backdrop-blur-md border border-white/10 hover:border-fuchsia-500/50 hover:bg-white/10 transition-all duration-300 rounded-xl overflow-hidden">
      {/* Decorative gradient blur */}
      <div className="absolute -right-20 -top-20 w-40 h-40 bg-fuchsia-500/10 blur-[80px] group-hover:bg-fuchsia-500/20 transition-all duration-500" />
      
      <div className="flex justify-between items-start gap-6 relative z-10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-fuchsia-500/10 rounded-lg group-hover:scale-110 transition-transform duration-300">
              <Terminal className="w-5 h-5 text-fuchsia-400" />
            </div>
            <h3 className="text-xl font-medium tracking-tight text-white/90 group-hover:text-white transition-colors truncate">
              {vector.title}
            </h3>
          </div>
          
          <p className="text-text-secondary text-sm mb-4 line-clamp-2 leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity">
            {vector.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            {/* Blueprint Summary */}
            <div className="flex items-center gap-3 px-3 py-1.5 bg-black/20 rounded-full border border-white/5">
              <div className="flex items-center gap-1.5 text-fuchsia-400/80">
                <FileText className="w-3.5 h-3.5" />
                <span>{vector.instructions ? '1' : '0'}</span>
              </div>
              <div className="w-[1px] h-3 bg-white/10" />
              <div className="flex items-center gap-1.5 text-cyan-400/80">
                <Play className="w-3.5 h-3.5" />
                <span>{vector.activities?.length || 0}</span>
              </div>
              <div className="w-[1px] h-3 bg-white/10" />
              <div className="flex items-center gap-1.5 text-amber-400/80">
                <Calendar className="w-3.5 h-3.5" />
                <span>{vector.parameters?.length || 0}</span>
              </div>
            </div>

            <div className="flex items-center text-text-secondary/60">
              <Clock className="w-3.5 h-3.5 mr-1.5" />
              {convertToLocaleDateString(lastModified)}
            </div>
            
            {(schedule_cron || slash_command) && (
              <div className="flex items-center gap-3">
                {schedule_cron && (
                  <div className="flex items-center text-cyan-400/80 bg-cyan-400/10 px-2 py-0.5 rounded border border-cyan-400/20">
                    <Clock className="w-3 h-3 mr-1.5" />
                    {getReadableCron(schedule_cron)}
                  </div>
                )}
                {slash_command && (
                  <div className="flex items-center text-fuchsia-400/80 bg-fuchsia-400/10 px-2 py-0.5 rounded border border-fuchsia-400/20 font-mono">
                    /{slash_command}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={(e) => {
            e.stopPropagation();
            handleOpenSlashCommandDialog(vectorManifestResponse);
          }}
          variant={slash_command ? 'default' : 'outline'}
          size="sm"
          className="h-8 w-8 p-0"
          title={slash_command ? intl.formatMessage(i18n.editSlashCommand) : intl.formatMessage(i18n.addSlashCommand)}
        >
          <Terminal className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            onClick={async (e) => {
              e.stopPropagation();
              await handleStartvectorChat(vectorManifestResponse.id);
            }}
            size="sm"
            className="h-10 px-4 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-lg shadow-lg shadow-fuchsia-500/20 transition-all active:scale-95"
            title={intl.formatMessage(i18n.useVector)}
          >
            <Play className="w-4 h-4 mr-2" />
            Launch
          </Button>
          <Button
            onClick={async (e) => {
              e.stopPropagation();
              await handleStartvectorChatInNewWindow(vectorManifestResponse.id);
            }}
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            title={intl.formatMessage(i18n.openInNewWindow)}
          >
            <ExternalLink className="w-4 h-4" />
          </Button>
          <Button
            onClick={async (e) => {
              e.stopPropagation();
              await handleEditvector(vectorManifestResponse);
            }}
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0"
            title={intl.formatMessage(i18n.editvector)}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                onClick={(e) => e.stopPropagation()}
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                title={intl.formatMessage(i18n.sharevector)}
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onClick={() => handleCopyDeeplink(vectorManifestResponse)}>
                <Link className="w-4 h-4" />
                {intl.formatMessage(i18n.copyDeeplink)}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCopyYaml(vectorManifestResponse)}>
                <Copy className="w-4 h-4" />
                {intl.formatMessage(i18n.copyYaml)}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExportFile(vectorManifestResponse)}>
                <Download className="w-4 h-4" />
                {intl.formatMessage(i18n.exportToFile)}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              handleOpenScheduleDialog(vectorManifestResponse);
            }}
            variant={schedule_cron ? 'default' : 'outline'}
            size="sm"
            className="h-8 w-8 p-0"
            title={schedule_cron ? intl.formatMessage(i18n.editSchedule) : intl.formatMessage(i18n.addSchedule)}
          >
            <Clock className="w-4 h-4" />
          </Button>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              handleDeletevector(vectorManifestResponse);
            }}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            title={intl.formatMessage(i18n.deletevector)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );

  const vectorSkeleton = () => (
    <Card className="p-2 mb-2 bg-background-primary">
      <div className="flex justify-between items-start gap-4">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-5 w-3/4 mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
    </Card>
  );

  const renderContent = () => {
    if (loading || showSkeleton) {
      return (
        <div className="space-y-6">
          <div className="space-y-3">
            <Skeleton className="h-6 w-24" />
            <div className="space-y-2">
              <vectorSkeleton />
              <vectorSkeleton />
              <vectorSkeleton />
            </div>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-text-secondary">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <p className="text-lg mb-2">{intl.formatMessage(i18n.errorLoadingvectors)}</p>
          <p className="text-sm text-center mb-4">{error}</p>
          <Button onClick={loadSavedvectors} variant="default">
            {intl.formatMessage(i18n.tryAgain)}
          </Button>
        </div>
      );
    }

    if (savedvectors.length === 0) {
      return (
        <div className="flex flex-col justify-center pt-2 h-full">
          <p className="text-lg">{intl.formatMessage(i18n.noSavedvectors)}</p>
          <p className="text-sm text-text-secondary">{intl.formatMessage(i18n.noSavedvectorsDescription)}</p>
        </div>
      );
    }

    if (filteredvectors.length === 0 && searchTerm) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-text-secondary mt-4">
          <FileText className="h-12 w-12 mb-4" />
          <p className="text-lg mb-2">{intl.formatMessage(i18n.noMatchingvectors)}</p>
          <p className="text-sm">{intl.formatMessage(i18n.adjustSearchTerms)}</p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {filteredvectors.map((vectorManifestResponse: vectorManifest) => (
          <vectorItem
            key={vectorManifestResponse.id}
            vectorManifestResponse={vectorManifestResponse}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <MainPanelLayout>
        <div className="flex-1 flex flex-col min-h-0">
          <div className="bg-background-primary px-8 pb-8 pt-16">
            <div className="flex flex-col page-transition">
              <div className="flex justify-between items-center mb-1">
                <h1 className="text-4xl font-light">{intl.formatMessage(i18n.vectorsTitle)}</h1>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowCreateDialog(true)}
                    variant="default"
                    size="default"
                    className="flex items-center gap-2 bg-fuchsia-600 hover:bg-fuchsia-500 text-white border-none rounded-xl px-5 shadow-lg shadow-fuchsia-500/20"
                  >
                    <FileText className="w-4 h-4" />
                    {intl.formatMessage(i18n.createVector)}
                  </Button>
                  <ImportVectorButton onClick={() => setShowImportDialog(true)} />
                </div>
              </div>
              <p className="text-base text-text-secondary mb-1 opacity-60">
                {intl.formatMessage(i18n.vectorsDescription, { shortcut: getSearchShortcutText() })}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 relative px-8">
            <ScrollArea className="h-full">
              <SearchView onSearch={(term) => setSearchTerm(term)} placeholder={intl.formatMessage(i18n.searchvectorsPlaceholder)}>
                <div
                  className={`h-full relative transition-all duration-300 ${
                    showContent ? 'opacity-100 animate-in fade-in ' : 'opacity-0'
                  }`}
                >
                  {renderContent()}
                </div>
              </SearchView>
            </ScrollArea>
          </div>
        </div>
      </MainPanelLayout>

      {showEditor && selectedvector && (
        <VectorEditorModal
          isOpen={showEditor}
          onClose={handleEditorClose}
          vector={selectedvector.vector}
          vectorId={selectedvector.id}
        />
      )}

      <ImportVectorForm
        isOpen={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        onSuccess={loadSavedvectors}
      />

      {showCreateDialog && (
        <VectorEditorModal
          isOpen={showCreateDialog}
          onClose={() => {
            setShowCreateDialog(false);
            loadSavedvectors();
          }}
          isCreateMode={true}
        />
      )}

      {showScheduleDialog && schedulevectorManifest && (
        <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {intl.formatMessage(i18n.scheduleDialogTitle, { action: schedulevectorManifest.schedule_cron ? 'Edit' : 'Add' })}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <CronPicker
                schedule={
                  schedulevectorManifest.schedule_cron
                    ? {
                        id: schedulevectorManifest.id,
                        source: '',
                        cron: schedulevectorManifest.schedule_cron,
                        last_run: null,
                        currently_running: false,
                        paused: false,
                      }
                    : null
                }
                onChange={setScheduleCron}
                isValid={setScheduleIsValid}
              />
              <div className="flex gap-2 justify-end">
                {schedulevectorManifest.schedule_cron && (
                  <Button variant="outline" onClick={handleRemoveSchedule}>
                    {intl.formatMessage(i18n.removeSchedule)}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
                  {intl.formatMessage(i18n.cancel)}
                </Button>
                <Button onClick={handleSaveSchedule} disabled={!scheduleValid}>
                  {intl.formatMessage(i18n.save)}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {showSlashCommandDialog && slashCommandvectorManifest && (
        <Dialog open={showSlashCommandDialog} onOpenChange={setShowSlashCommandDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{intl.formatMessage(i18n.slashCommandTitle)}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-3">
                  {intl.formatMessage(i18n.slashCommandDescription)}
                </p>
                <div className="flex gap-2 items-center">
                  <span className="text-muted-foreground">/</span>
                  <input
                    type="text"
                    value={slashCommand}
                    onChange={(e) => setSlashCommand(e.target.value)}
                    placeholder={intl.formatMessage(i18n.slashCommandPlaceholder)}
                    className="flex-1 px-3 py-2 border rounded text-sm"
                  />
                </div>
                {slashCommand && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {intl.formatMessage(i18n.slashCommandUsageHint, { command: slashCommand })}
                  </p>
                )}
              </div>

              <div className="flex gap-2 justify-end">
                {slashCommandvectorManifest.slash_command && (
                  <Button variant="outline" onClick={handleRemoveSlashCommand}>
                    {intl.formatMessage(i18n.remove)}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setShowSlashCommandDialog(false)}>
                  {intl.formatMessage(i18n.cancel)}
                </Button>
                <Button onClick={handleSaveSlashCommand}>{intl.formatMessage(i18n.save)}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
