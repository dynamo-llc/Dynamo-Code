import { useEffect, useState, useCallback } from 'react';
import { all_dynamo_modes, ModeSelectionItem } from './ModeSelectionItem';
import { useConfig } from '../../ConfigContext';
import { ConversationLimitsDropdown } from './ConversationLimitsDropdown';
import { updateSession } from '../../../api';

export const ModeSection = ({ sessionId }: { sessionId?: string }) => {
  const [currentMode, setCurrentMode] = useState('auto');
  const [maxTurns, setMaxTurns] = useState<number>(1000);
  const { config, read, upsert } = useConfig();

  const handleModeChange = async (newMode: string) => {
    try {
      if (sessionId) {
        await updateSession({ body: { session_id: sessionId, dynamo_mode: newMode } });
      }
      await upsert('dynamo_mode', newMode, false);
      setCurrentMode(newMode);
    } catch (error) {
      console.error('Error updating Dynamo mode:', error);
      throw new Error(`Failed to store new Dynamo mode: ${newMode}`);
    }
  };

  useEffect(() => {
    const mode = config.dynamo_mode as string | undefined;
    if (mode) {
      setCurrentMode(mode);
    }
  }, [config.dynamo_mode]);

  const fetchMaxTurns = useCallback(async () => {
    try {
      const turns = (await read('Dynamo_MAX_TURNS', false)) as number;
      if (turns) {
        setMaxTurns(turns);
      }
    } catch (error) {
      console.error('Error fetching max turns:', error);
    }
  }, [read]);

  const handleMaxTurnsChange = async (value: number) => {
    try {
      await upsert('Dynamo_MAX_TURNS', value, false);
      setMaxTurns(value);
    } catch (error) {
      console.error('Error updating max turns:', error);
    }
  };

  useEffect(() => {
    fetchMaxTurns();
  }, [fetchMaxTurns]);

  return (
    <div className="space-y-1">
      {/* Mode Selection */}
      {all_dynamo_modes.map((mode) => (
        <ModeSelectionItem
          key={mode.key}
          mode={mode}
          currentMode={currentMode}
          showDescription={true}
          isApproveModeConfigure={false}
          handleModeChange={handleModeChange}
        />
      ))}

      {/* Conversation Limits Dropdown */}
      <ConversationLimitsDropdown maxTurns={maxTurns} onMaxTurnsChange={handleMaxTurnsChange} />
    </div>
  );
};

