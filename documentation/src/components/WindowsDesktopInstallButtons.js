import Link from "@docusaurus/Link";
import { IconDownload } from "@site/src/components/icons/download";

const WindowsDesktopInstallButtons = () => {
  return (
    <div>
      <p>Click one of the buttons below to download dynamo Desktop for Windows:</p>
      <div className="pill-button">
        <Link
          className="button button--primary button--lg"
          to="https://github.com/aaif-dynamo/dynamo/releases/download/stable/dynamo-win32-x64.zip"
        >
          <IconDownload /> Windows
        </Link>
      </div>
    </div>
  );
};

export default WindowsDesktopInstallButtons;

