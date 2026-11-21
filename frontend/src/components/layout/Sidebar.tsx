import {
  Brain,
  LayoutDashboard,
  Mic,
  History,
  ChartNoAxesColumnIncreasing,
  Settings,
  HelpCircle,
  ChevronRight,
} from "lucide-react";

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  const navigation = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "New Interview",
      icon: Mic,
    },
    {
      label: "Interview History",
      icon: History,
    },
    {
      label: "Performance",
      icon: ChartNoAxesColumnIncreasing,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Brain size={21} />
        </div>

        <div className="brand-content">
          <h1>
            Assessly <span>AI</span>
          </h1>
          <p>Interview Intelligence</p>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-section-label">WORKSPACE</p>

        <nav className="sidebar-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.label;

            return (
              <button
                key={item.label}
                className={`sidebar-nav-item ${active ? "active" : ""}`}
                onClick={() => onNavigate(item.label)}
              >
                <Icon size={19} strokeWidth={1.8} />

                <span>{item.label}</span>

                {active && <div className="active-indicator" />}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button className="sidebar-nav-item">
          <HelpCircle size={19} />
          <span>Help & Support</span>
        </button>

        <button className="sidebar-nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-profile">
          <div className="profile-avatar">S</div>

          <div className="profile-info">
            <p className="profile-name">Srinija</p>
            <p className="profile-role">Personal Workspace</p>
          </div>

          <ChevronRight size={16} className="profile-chevron" />
        </div>
      </div>
    </aside>
  );
}