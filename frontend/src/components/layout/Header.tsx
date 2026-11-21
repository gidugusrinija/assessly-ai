import { Bell, Search, HelpCircle } from "lucide-react";

interface HeaderProps {
  pageTitle: string;
}

export default function Header({ pageTitle }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-left">
        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">{pageTitle}</span>
        </div>
      </div>

      <div className="header-actions">
        <button className="header-icon-button" title="Search">
          <Search size={18} />
        </button>

        <button className="header-icon-button" title="Notifications">
          <Bell size={18} />
        </button>

        <button className="header-help-button">
          <HelpCircle size={17} />
          <span>Help</span>
        </button>

        <div className="header-avatar">S</div>
      </div>
    </header>
  );
}