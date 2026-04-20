import { Dynamo, DynamoEnergy } from './icons/Dynamo';
import { cn } from '../utils';

interface DynamoLogoProps {
  className?: string;
  size?: 'default' | 'small';
  hover?: boolean;
}

export default function DynamoLogo({
  className = '',
  size = 'default',
  hover = true,
}: DynamoLogoProps) {
  const sizes = {
    default: {
      frame: 'w-16 h-16',
      energy: 'w-16 h-16',
      dynamo: 'w-16 h-16',
    },
    small: {
      frame: 'w-8 h-8',
      energy: 'w-8 h-8',
      dynamo: 'w-8 h-8',
    },
  } as const;

  const currentSize = sizes[size];

  return (
    <div
      className={cn(
        className,
        currentSize.frame,
        'relative overflow-hidden flex items-center justify-center',
        hover && 'group/with-hover'
      )}
    >
      <DynamoEnergy
        className={cn(
          currentSize.energy,
          'absolute transition-all duration-300 z-1',
          hover && 'opacity-30 group-hover/with-hover:opacity-100 group-hover/with-hover:scale-110'
        )}
      />
      <Dynamo className={cn(currentSize.dynamo, 'relative z-2 text-dynamo-blue group-hover/with-hover:text-dynamo-energy transition-colors duration-300')} />
    </div>
  );
}

