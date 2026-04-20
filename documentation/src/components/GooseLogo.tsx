import { useColorMode } from '@docusaurus/theme-common';

export const dynamoLogo = (props: { className?: string }) => {
  const { colorMode } = useColorMode();
  
  const logoSrc = colorMode === 'dark' 
    ? 'img/dynamo-logo-white.png' 
    : 'img/dynamo-logo-black.png';
  
  const logoAlt = 'dynamo logo';

  return (
    <img
      src={logoSrc}
      alt={logoAlt}
      className={props.className}
      style={{ height: 'auto', maxWidth: '100%' }}
    />
  );
};

