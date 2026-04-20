import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu } from 'lucide-react';
import { defineMessages, useIntl } from '../../i18n';
import { Button } from '../ui/button';
import ChatSessionsContainer from '../ChatSessionsContainer';
import { useChatContext } from '../../contexts/ChatContext';
import { NavigationProvider, useNavigationContext } from './NavigationContext';
import { Navigation } from './NavigationPanel';
import { NAV_DIMENSIONS, Z_INDEX } from './constants';
import { cn } from '../../utils';
import { UserInput } from '../../types/message';
import { LayoutDashboard, Radio } from 'lucide-react';
import { NavigationOverlay } from './navigation/NavigationOverlay';
import { MissionDashboard } from '../dashboard/MissionDashboard';

const i18n = defineMessages({
  closeNavigation: {
    id: 'appLayout.closeNavigation',
    defaultMessage: 'Close navigation',
  },
  openNavigation: {
    id: 'appLayout.openNavigation',
    defaultMessage: 'Open navigation',
  },
});

interface AppLayoutContentProps {
  activeSessions: Array<{
    sessionId: string;
    initialMessage?: UserInput;
  }>;
}

const AppLayoutContent: React.FC<AppLayoutContentProps> = ({ activeSessions }) => {
  const intl = useIntl();
  const location = useLocation();
  const safeIsMacOS = (window?.electron?.platform || 'darwin') === 'darwin';
  const chatContext = useChatContext();
  const isOnPairRoute = location.pathname === '/pair';

  const {
    isNavExpanded,
    setIsNavExpanded,
    effectiveNavigationMode,
    effectiveNavigationStyle,
    navigationPosition,
    isHorizontalNav,
    isCondensedIconOnly,
  } = useNavigationContext();

  const [isMissionDashboardOpen, setIsMissionDashboardOpen] = useState(false);
  const [navWidth, setNavWidth] = useState<number | null>(null);
  const navWidthRef = useRef<number | null>(null);

  useEffect(() => {
    window.electron.getSetting('navExpandedWidth').then((delta) => {
      if (delta !== null) {
        setNavWidth(
          Math.min(
            NAV_DIMENSIONS.MAX_NAV_WIDTH,
            Math.max(NAV_DIMENSIONS.MIN_NAV_WIDTH, NAV_DIMENSIONS.CONDENSED_WIDTH + delta)
          )
        );
      }
    });
  }, []);

  const isResizable =
    !isHorizontalNav && !isCondensedIconOnly && effectiveNavigationMode === 'push' && isNavExpanded;

  const dragStateRef = useRef<{ startX: number; startWidth: number; direction: 1 | -1 } | null>(
    null
  );
  const navRef = useRef<HTMLDivElement>(null);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!dragStateRef.current) return;
    const delta = (e.clientX - dragStateRef.current.startX) * dragStateRef.current.direction;
    const newWidth = Math.min(
      NAV_DIMENSIONS.MAX_NAV_WIDTH,
      Math.max(NAV_DIMENSIONS.MIN_NAV_WIDTH, dragStateRef.current.startWidth + delta)
    );
    navWidthRef.current = newWidth;
    setNavWidth(newWidth);
  }, []);

  const onMouseUp = useCallback(() => {
    dragStateRef.current = null;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    if (navWidthRef.current !== null) {
      window.electron.setSetting(
        'navExpandedWidth',
        navWidthRef.current - NAV_DIMENSIONS.CONDENSED_WIDTH
      );
    }
  }, [onMouseMove]);

  const onHandleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const currentWidth =
        navRef.current?.getBoundingClientRect().width ?? NAV_DIMENSIONS.CONDENSED_WIDTH;
      dragStateRef.current = {
        startX: e.clientX,
        startWidth: currentWidth,
        direction: navigationPosition === 'right' ? -1 : 1,
      };
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    },
    [navigationPosition, onMouseMove, onMouseUp]
  );

  useEffect(() => {
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [onMouseMove, onMouseUp]);

  if (!chatContext) {
    throw new Error('AppLayoutContent must be used within ChatProvider');
  }

  const { setChat } = chatContext;

  // Hide the titlebar drag region when nav is at the top in push mode,
  // since the nav occupies that space and the drag region blocks interactions
  const isPushTopNav =
    effectiveNavigationMode === 'push' && navigationPosition === 'top' && isNavExpanded;
  React.useEffect(() => {
    const dragRegion = document.querySelector('.titlebar-drag-region') as HTMLElement | null;
    if (!dragRegion) return;
    if (isPushTopNav) {
      dragRegion.style.display = 'none';
    } else {
      dragRegion.style.display = '';
    }
    return () => {
      dragRegion.style.display = '';
    };
  }, [isPushTopNav]);

  const headerPadding = safeIsMacOS ? 'pl-[96px]' : 'pl-4';
  const headerTop = safeIsMacOS ? 'top-[15px]' : 'top-[11px]';

  // Determine flex direction based on navigation position (for push mode)
  const getLayoutClass = () => {
    if (effectiveNavigationMode === 'overlay') {
      return 'flex-row';
    }

    switch (navigationPosition) {
      case 'top':
        return 'flex-col';
      case 'bottom':
        return 'flex-col-reverse';
      case 'left':
        return 'flex-row';
      case 'right':
        return 'flex-row-reverse';
      default:
        return 'flex-row';
    }
  };

  // Main content area
  const mainContent = (
    <div className="flex-1 overflow-hidden min-h-0">
      <div className="h-full w-full bg-background-primary rounded-lg overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 10, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -10, filter: 'blur(10px)' }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-0"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
        {/* Always render ChatSessionsContainer to keep SSE connections alive.
            When navigating away from /pair, hide it with CSS */}
        <div className={isOnPairRoute ? 'contents' : 'hidden'}>
          <ChatSessionsContainer setChat={setChat} activeSessions={activeSessions} />
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        'flex flex-1 w-full h-full relative animate-fade-in bg-background-secondary',
        getLayoutClass()
      )}
    >
      {/* Header controls */}
      <div
        style={{ zIndex: Z_INDEX.HEADER }}
        className={cn(
          'absolute flex items-center gap-1',
          effectiveNavigationStyle === 'condensed' &&
            navigationPosition === 'bottom' &&
            effectiveNavigationMode === 'push'
            ? 'bottom-4 right-6'
            : cn(
                headerPadding,
                headerTop,
                navigationPosition === 'right' ? 'right-6 left-auto' : 'ml-1.5'
              )
        )}
      >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Mission Dashboard Trigger - Only shown during active sessions */}
        {activeSessions.length > 0 && (
          <Button
            onClick={() => setIsMissionDashboardOpen(!isMissionDashboardOpen)}
            className={cn(
              "no-drag transition-all duration-300",
              isMissionDashboardOpen 
                ? "bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30 shadow-[0_0_15px_rgba(232,121,249,0.3)]" 
                : "hover:!bg-background-tertiary"
            )}
            variant="ghost"
            size="xs"
            title="Mission Control"
          >
            <Radio className={cn("w-5 h-5", isMissionDashboardOpen && "animate-pulse")} />
          </Button>
        )}
      </div>

      {/* Main content with navigation */}
      <div className={cn('flex flex-1 w-full h-full min-h-0 p-[2px]', getLayoutClass())}>
        {/* Push mode navigation (inline) with animation */}
        {effectiveNavigationMode === 'push' && (
          <motion.div
            ref={navRef}
            key="push-nav"
            initial={false}
            animate={{
              width: isHorizontalNav
                ? '100%'
                : isNavExpanded
                  ? effectiveNavigationStyle === 'expanded'
                    ? (navWidth ?? '30%')
                    : isCondensedIconOnly
                      ? NAV_DIMENSIONS.CONDENSED_ICON_ONLY_WIDTH
                      : (navWidth ?? NAV_DIMENSIONS.CONDENSED_WIDTH)
                  : 0,
              height: isHorizontalNav
                ? isNavExpanded
                  ? effectiveNavigationStyle === 'expanded'
                    ? NAV_DIMENSIONS.EXPANDED_HEIGHT
                    : NAV_DIMENSIONS.CONDENSED_HEIGHT
                  : 0
                : '100%',
            }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 40,
            }}
            style={{
              maxWidth:
                !isHorizontalNav && effectiveNavigationStyle === 'expanded'
                  ? NAV_DIMENSIONS.MAX_NAV_WIDTH
                  : undefined,
              minWidth:
                !isHorizontalNav && effectiveNavigationStyle === 'condensed' && isNavExpanded
                  ? isCondensedIconOnly
                    ? NAV_DIMENSIONS.CONDENSED_ICON_ONLY_WIDTH
                    : NAV_DIMENSIONS.CONDENSED_WIDTH
                  : undefined,
              minHeight:
                isHorizontalNav && isNavExpanded
                  ? effectiveNavigationStyle === 'expanded'
                    ? NAV_DIMENSIONS.EXPANDED_HEIGHT
                    : NAV_DIMENSIONS.CONDENSED_HEIGHT
                  : undefined,
              height: !isHorizontalNav ? '100%' : undefined,
            }}
            className={cn(
              'relative flex-shrink-0 overflow-visible',
              isHorizontalNav ? 'w-full' : 'h-full'
            )}
          >
            <div
              className={cn(
                'w-full h-full',
                effectiveNavigationStyle === 'condensed' && !isHorizontalNav
                  ? 'overflow-visible'
                  : 'overflow-hidden'
              )}
            >
              <Navigation />
            </div>
            {isResizable && (
              <div
                onMouseDown={onHandleMouseDown}
                className={cn(
                  'absolute top-0 w-2 h-full z-20 cursor-col-resize group flex items-center justify-center',
                  navigationPosition === 'right' ? '-left-1' : '-right-1'
                )}
              >
                <div className="w-px h-full bg-border-subtle opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
          </motion.div>
        )}

        {/* Main content */}
        {mainContent}
      </div>

      {/* Mission Control Dashboard Overlay */}
      <NavigationOverlay
        isOpen={isMissionDashboardOpen}
        position="bottom"
        onClose={() => setIsMissionDashboardOpen(false)}
      >
        <div className="w-[1200px] max-w-[95vw] h-[800px] max-h-[85vh] glass-dark rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)]">
          <MissionDashboard 
            sessionTitle={activeSessions[activeSessions.length - 1]?.sessionId || 'Session'}
            onClose={() => setIsMissionDashboardOpen(false)} 
          />
        </div>
      </NavigationOverlay>

      {/* Overlay mode navigation */}
      {effectiveNavigationMode === 'overlay' && <Navigation />}
    </div>
  );
};

interface AppLayoutProps {
  activeSessions: Array<{
    sessionId: string;
    initialMessage?: UserInput;
  }>;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ activeSessions }) => {
  return (
    <NavigationProvider>
      <AppLayoutContent activeSessions={activeSessions} />
    </NavigationProvider>
  );
};
