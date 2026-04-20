import DynamoLogo from './DynamoLogo';
import AnimatedIcons from './AnimatedIcons';
import PulsingEnergy from './PulsingEnergy';
import { ChatState } from '../types/chatState';
import { defineMessages, useIntl } from '../i18n';

interface LoadingDynamoProps {
  message?: string;
  chatState?: ChatState;
}

const i18n = defineMessages({
  loadingConversation: {
    id: 'loadingDynamo.loadingConversation',
    defaultMessage: 'loading connection...',
  },
  thinking: {
    id: 'loadingDynamo.thinking',
    defaultMessage: 'Dynamo Coder is processing…',
  },
  streaming: {
    id: 'loadingDynamo.streaming',
    defaultMessage: 'Dynamo Coder is generating…',
  },
  waiting: {
    id: 'loadingDynamo.waiting',
    defaultMessage: 'Dynamo Coder is waiting…',
  },
  compacting: {
    id: 'loadingDynamo.compacting',
    defaultMessage: 'Dynamo Coder is optimizing conversation...',
  },
  idle: {
    id: 'loadingDynamo.idle',
    defaultMessage: 'Dynamo Coder is active…',
  },
  restartingAgent: {
    id: 'loadingDynamo.restartingAgent',
    defaultMessage: 'refreshing session...',
  },
});

const STATE_ICONS: Record<ChatState, React.ReactNode> = {
  [ChatState.LoadingConversation]: <PulsingEnergy className="flex-shrink-0" />,
  [ChatState.Thinking]: <AnimatedIcons className="flex-shrink-0" cycleInterval={400} />,
  [ChatState.Streaming]: <PulsingEnergy className="flex-shrink-0" />,
  [ChatState.WaitingForUserInput]: (
    <AnimatedIcons className="flex-shrink-0" cycleInterval={600} variant="waiting" />
  ),
  [ChatState.Compacting]: <AnimatedIcons className="flex-shrink-0" cycleInterval={600} />,
  [ChatState.Idle]: <DynamoLogo size="small" hover={false} />,
  [ChatState.RestartingAgent]: <PulsingEnergy className="flex-shrink-0" />,
};

const STATE_MESSAGE_KEYS: Record<ChatState, keyof typeof i18n> = {
  [ChatState.LoadingConversation]: 'loadingConversation',
  [ChatState.Thinking]: 'thinking',
  [ChatState.Streaming]: 'streaming',
  [ChatState.WaitingForUserInput]: 'waiting',
  [ChatState.Compacting]: 'compacting',
  [ChatState.Idle]: 'idle',
  [ChatState.RestartingAgent]: 'restartingAgent',
};

const LoadingDynamo = ({ message, chatState = ChatState.Idle }: LoadingDynamoProps) => {
  const intl = useIntl();
  const displayMessage = message || intl.formatMessage(i18n[STATE_MESSAGE_KEYS[chatState]]);
  const icon = STATE_ICONS[chatState];

  return (
    <div className="w-full animate-fade-slide-up">
      <div
        data-testid="loading-indicator"
        className="flex items-center gap-2 text-xs text-text-primary py-2 italic font-medium"
      >
        <div className="text-dynamo-blue">{icon}</div>
        {displayMessage}
      </div>
    </div>
  );
};

export default LoadingDynamo;

