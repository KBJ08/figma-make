import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

export type Page = "dashboard" | "requests" | "vacancies" | "report" | "users" | "profile";
export type Person = {
  name: string;
  username: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
};

export function RecordDialog({
  title,
  fields,
  close,
  save,
}: {
  title: string;
  fields: { key: string; label: string; type?: string; options?: string[] }[];
  close: () => void;
  save: (data: Record<string, string>) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog className="record-dialog" ref={dialog} onCancel={close}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save(Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>);
          close();
        }}
      >
        <div className="panel-heading">
          <div>
            <h3>{title}</h3>
            <p>Деректер тек осы бөлімдегі демо сессияда сақталады.</p>
          </div>
          <button className="icon-button" type="button" aria-label="Жабу" onClick={close}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="form-grid">
          {fields.map((field) => (
            <label key={field.key}>
              {field.label}
              {field.options ? (
                <select name={field.key}>
                  {field.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              ) : (
                <input
                  name={field.key}
                  type={field.type || "text"}
                  required
                  min={field.type === "number" ? 1 : undefined}
                />
              )}
            </label>
          ))}
        </div>
        <div className="form-actions">
          <button type="submit" className="button">
            Қосу
          </button>
          <button type="button" className="button secondary" onClick={close}>
            Бас тарту
          </button>
        </div>
      </form>
    </dialog>
  );
}
export const initialPerson: Person = {
  name: "Бекжан Ж.",
  username: "bekzhan.hr",
  email: "bekzhan@company.kz",
  phone: "",
  location: "Алматы, Қазақстан",
  bio: "Адамдар мен мүмкіндіктерді байланыстырамын.",
};

export function Icon({
  name,
  size = 20,
  ...props
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const paths: Record<string, ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    file: (
      <>
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
        <path d="M14 3v6h6M8 13h8M8 17h5" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="3" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a21 21 0 0 0 18 0M12 11v4" />
      </>
    ),
    chart: (
      <>
        <path d="M4 3v17h17M8 15v-4M13 15V7M18 15V4" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 21v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M21 21v-2a6 6 0 0 0-4-5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    chevron: <path d="m8 10 4 4 4-4" />,
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    spark: (
      <>
        <path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z" />
        <path d="M20 2v4M18 4h4" />
      </>
    ),
    send: (
      <>
        <path d="m21 3-7 18-4-7-7-4zM10 14 21 3" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="3" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
      </>
    ),
    logout: (
      <>
        <path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M9 12h12m-5-5 5 5-5 5" />
      </>
    ),
    edit: (
      <>
        <path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15z" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    shield: (
      <>
        <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z" />
        <path d="m8 12 3 3 5-5" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.grid}
    </svg>
  );
}

export const sections: { id: Page; label: string; icon: string }[] = [
  { id: "dashboard", label: "Басты панель", icon: "grid" },
  { id: "requests", label: "Өтінімдер", icon: "file" },
  { id: "vacancies", label: "Бос орындар", icon: "briefcase" },
  { id: "report", label: "Тапшылық есебі", icon: "chart" },
  { id: "users", label: "Пайдаланушылар", icon: "users" },
];

export function Topbar({
  page,
  go,
  person,
  logout,
}: {
  page: Page;
  go: (p: Page) => void;
  person: Person;
  logout: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [account, setAccount] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const shell = useRef<HTMLElement>(null);
  useEffect(() => {
    function close(e: MouseEvent) {
      if (!shell.current?.contains(e.target as Node)) {
        setAccount(false);
        setNotifications(false);
      }
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAccount(false);
        setMenu(false);
        setNotifications(false);
      }
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const navigate = (p: Page) => {
    go(p);
    setMenu(false);
    setAccount(false);
    setNotifications(false);
  };
  return (
    <header className="topbar" ref={shell}>
      <div className="topbar-inner">
        <button className="wordmark" onClick={() => navigate("dashboard")} aria-label="Басты бет">
          <span className="logo-symbol">
            <i />
            <i />
            <i />
          </span>
          <span>
            QADAM<span className="wordmark-dot">.</span>
          </span>
          <span className="workspace-label">HR workspace</span>
        </button>
        <nav className={menu ? "topnav expanded" : "topnav"} aria-label="Негізгі навигация">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => navigate(s.id)}
              className={s.id === page ? "active" : ""}
              aria-current={s.id === page ? "page" : undefined}
            >
              {s.label}
              {s.id === "requests" && <span className="nav-count">6</span>}
            </button>
          ))}
        </nav>
        <div className="topbar-actions">
          <div className="dropdown-anchor">
            <button
              className="icon-button notification-button"
              aria-label="Хабарламалар"
              aria-expanded={notifications}
              onClick={() => {
                setNotifications(!notifications);
                setAccount(false);
              }}
            >
              <Icon name="bell" />
              <i />
            </button>
            {notifications && (
              <div className="header-dropdown notifications">
                <strong>Хабарламалар</strong>
                <p>Жұмыс кеңістігіндегі соңғы жаңалықтар</p>
                <button onClick={() => navigate("requests")}>
                  <span className="notification-icon">
                    <Icon name="file" />
                  </span>
                  <span>
                    <b>Жаңа өтінім қарауды күтуде</b>
                    <small>RQ-0412 · IT бөлімі</small>
                  </span>
                  <Icon name="arrow" size={16} />
                </button>
                <button onClick={() => navigate("vacancies")}>
                  <span className="notification-icon">
                    <Icon name="users" />
                  </span>
                  <span>
                    <b>Үміткерлерді қарап шығыңыз</b>
                    <small>14 үміткер іріктеуде</small>
                  </span>
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            )}
          </div>
          <span className="header-divider" />
          <div className="dropdown-anchor">
            <button
              className="account-button"
              onClick={() => {
                setAccount(!account);
                setNotifications(false);
              }}
              aria-expanded={account}
            >
              <span className="avatar">БЖ</span>
              <span className="account-text">
                <b>{person.name}</b>
                <small>HR маманы</small>
              </span>
              <Icon name="chevron" size={15} />
            </button>
            {account && (
              <div className="header-dropdown account-dropdown">
                <small>ЖЕКЕ КАБИНЕТ</small>
                <button onClick={() => navigate("profile")}>
                  <Icon name="users" size={17} />
                  Менің профилім
                  <Icon name="arrow" size={16} />
                </button>
                <button onClick={logout}>
                  <Icon name="logout" size={17} />
                  Шығу
                </button>
              </div>
            )}
          </div>
          <button
            className="icon-button nav-toggle"
            aria-label="Мәзір"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Icon name={menu ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function WorkforceVisual() {
  return (
    <div className="workforce-visual" aria-hidden="true">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="orbit orbit-three" />
      <div className="visual-mini person-one">
        <span className="mini-avatar">ДТ</span>
        <div>
          <b>Дәурен Т.</b>
          <small>Бөлім басшысы</small>
        </div>
        <span className="mini-check">
          <Icon name="check" size={11} />
        </span>
      </div>
      <div className="visual-analytics">
        <div className="visual-analytics-title">
          <span>
            <i />
            Команда өсімі
          </span>
          <Icon name="chart" size={15} />
        </div>
        <div className="visual-number">
          42<span>қызметкер</span>
          <b>+12%</b>
        </div>
        <div className="mini-chart">
          {[30, 44, 39, 57, 48, 66, 63, 79, 74, 89, 84, 100].map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="visual-chart-labels">
          <span>Қыр</span>
          <span>Қаз</span>
          <span>Қар</span>
        </div>
      </div>
      <div className="visual-mini person-two">
        <span className="mini-avatar blue">
          <Icon name="briefcase" size={17} />
        </span>
        <div>
          <b>Дұрыс адам.</b>
          <small>Дұрыс мүмкіндік.</small>
        </div>
      </div>
      <span className="visual-star">
        <Icon name="spark" size={20} />
      </span>
    </div>
  );
}

export function ProfilePage({
  person,
  update,
  logout,
}: {
  person: Person;
  update: (p: Person) => void;
  logout: () => void;
}) {
  const [tab, setTab] = useState("personal");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(person);
  const [saved, setSaved] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [weekly, setWeekly] = useState(false);
  const [security, setSecurity] = useState(false);
  function save(e: FormEvent) {
    e.preventDefault();
    update(draft);
    setEditing(false);
    setSaved(true);
  }
  return (
    <div className="profile-page">
      <div className="section-eyebrow">ЖЕКЕ КАБИНЕТ</div>
      <div className="page-header">
        <div>
          <h1>Менің профилім</h1>
          <p className="subtitle">Жеке мәліметтеріңіз бен аккаунтыңызды басқарыңыз.</p>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            setEditing(true);
            setDraft(person);
            setTab("personal");
            setSaved(false);
          }}
        >
          <Icon name="edit" size={16} />
          Профильді өңдеу
        </button>
      </div>
      <div className="profile-banner">
        <div className="profile-banner-lines" />
        <span>PEOPLE. POSSIBILITIES. PROGRESS.</span>
        <span className="banner-monogram">Q.</span>
      </div>
      <section className="profile-identity">
        <span className="avatar large">
          БЖ
          <span className="avatar-status" />
        </span>
        <div>
          <h2>
            {person.name}
            <span className="verified">
              <Icon name="check" size={13} />
            </span>
          </h2>
          <p>
            @{person.username}
            <span>·</span>HR маманы
          </p>
        </div>
        <span className="pill approved">
          <i />
          Белсенді аккаунт
        </span>
      </section>
      <div className="profile-tabs" role="tablist">
        {[
          ["personal", "Жеке ақпарат", "users"],
          ["account", "Аккаунт баптаулары", "globe"],
          ["security", "Қауіпсіздік", "shield"],
          ["activity", "Әрекеттер тарихы", "clock"],
        ].map(([id, label, icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              setSaved(false);
            }}
            className={tab === id ? "active" : ""}
          >
            <Icon name={icon} size={17} />
            {label}
          </button>
        ))}
      </div>
      {saved && (
        <div className="notice success" role="status">
          <span>
            <Icon name="check" size={16} /> Өзгерістер осы сессияда сақталды.
          </span>
          <button onClick={() => setSaved(false)} aria-label="Жабу">
            ×
          </button>
        </div>
      )}
      <div className="new-profile-layout">
        <section className="card profile-main-panel">
          {tab === "personal" && (
            <>
              <div className="panel-heading">
                <div>
                  <h3>Жеке ақпарат</h3>
                  <p>Жұмыс кеңістігіндегі негізгі мәліметтеріңіз.</p>
                </div>
                <span className="subtle-icon">
                  <Icon name="users" />
                </span>
              </div>
              {editing ? (
                <form onSubmit={save} className="profile-edit-form">
                  <div className="form-grid">
                    {[
                      ["name", "Аты-жөні"],
                      ["username", "Пайдаланушы аты"],
                      ["email", "Email"],
                      ["phone", "Телефон"],
                      ["location", "Орналасқан жері"],
                    ].map(([key, label]) => (
                      <label key={key}>
                        {label}
                        <input
                          required={key === "name" || key === "email" || key === "username"}
                          type={key === "email" ? "email" : key === "phone" ? "tel" : "text"}
                          value={draft[key as keyof Person]}
                          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                        />
                      </label>
                    ))}
                    <label className="full">
                      Өзім туралы
                      <textarea
                        value={draft.bio}
                        onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="form-actions">
                    <button className="button" type="submit">
                      Сақтау
                    </button>
                    <button
                      className="button secondary"
                      type="button"
                      onClick={() => setEditing(false)}
                    >
                      Бас тарту
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="profile-info-grid">
                  {[
                    ["Аты-жөні", person.name],
                    ["Пайдаланушы аты", `@${person.username}`],
                    ["Электрондық пошта", person.email],
                    ["Телефон", person.phone || "Көрсетілмеген"],
                    ["Орналасқан жері", person.location],
                    ["Бөлім", "HR бөлімі"],
                    ["Өзім туралы", person.bio],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value || "Көрсетілмеген"}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          )}
          {tab === "account" && (
            <>
              <div className="panel-heading">
                <div>
                  <h3>Аккаунт баптаулары</h3>
                  <p>Жұмыс кеңістігін өзіңізге ыңғайлаңыз.</p>
                </div>
                <Icon name="globe" />
              </div>
              <label className="setting-label">
                Интерфейс тілі
                <select defaultValue="kk">
                  <option value="kk">Қазақша</option>
                </select>
              </label>
              <Toggle
                label="Email хабарламалары"
                detail="Жаңа өтінімдер мен мәртебе өзгерістері."
                value={emailAlerts}
                onChange={() => setEmailAlerts(!emailAlerts)}
              />
              <Toggle
                label="Апталық шолу"
                detail="Кадр тапшылығы туралы қысқаша есеп."
                value={weekly}
                onChange={() => setWeekly(!weekly)}
              />
              <p className="footnote">Демо баптаулар. Нақты email хабарламалары жіберілмейді.</p>
            </>
          )}
          {tab === "security" && (
            <>
              <div className="panel-heading">
                <div>
                  <h3>Қауіпсіздік</h3>
                  <p>Аккаунтыңыздың қауіпсіздік параметрлері.</p>
                </div>
                <Icon name="shield" />
              </div>
              <div className="security-info">
                <span className="security-icon">
                  <Icon name="lock" size={25} />
                </span>
                <div>
                  <h4>Демонстрациялық аккаунт</h4>
                  <p>Нақты авторизация қосылмаған. Құпиясөздер жиналмайды және сақталмайды.</p>
                </div>
              </div>
              <Toggle
                label="Екі факторлы аутентификация"
                detail="Қорғаудың қосымша деңгейі · интерфейс демосы"
                value={security}
                onChange={() => setSecurity(!security)}
              />
              <div className="session-row">
                <Icon name="globe" />
                <div>
                  <b>Ағымдағы сессия</b>
                  <p>Осы браузер · Демонстрациялық режим</p>
                </div>
                <span className="pill approved">Белсенді</span>
              </div>
            </>
          )}
          {tab === "activity" && (
            <>
              <div className="panel-heading">
                <div>
                  <h3>Әрекеттер тарихы</h3>
                  <p>Жұмыс кеңістігіндегі әрекеттердің демо үлгісі.</p>
                </div>
                <Icon name="clock" />
              </div>
              {[
                [
                  "file",
                  "RQ-0412 өтінімі қарауға алынды",
                  "IT бөлімі · Backend әзірлеуші",
                  "19 қараша, 10:05",
                ],
                [
                  "users",
                  "Үміткер сұхбат кезеңіне ауыстырылды",
                  "Нұрлан Сәрсенов",
                  "18 қараша, 16:30",
                ],
                [
                  "check",
                  "RQ-0410 өтінімі бекітілді",
                  "Қаржы бөлімі · Бухгалтер",
                  "18 қараша, 11:20",
                ],
              ].map(([icon, title, detail, date]) => (
                <div className="activity-row" key={title}>
                  <span className="activity-icon">
                    <Icon name={icon} size={18} />
                  </span>
                  <div>
                    <b>{title}</b>
                    <p>{detail}</p>
                  </div>
                  <small>{date}</small>
                </div>
              ))}
            </>
          )}
        </section>
        <aside className="profile-side-panels">
          <section className="card profile-side-card">
            <span className="section-eyebrow">ЖҰМЫС КЕҢІСТІГІ</span>
            <h3>Адамдар — басты құндылық.</h3>
            <p>Әрбір дұрыс шешім мықты командадан басталады.</p>
            <div className="workspace-member">
              <span className="avatar">БЖ</span>
              <div>
                <b>{person.name}</b>
                <small>HR бөлімі · HR маманы</small>
              </div>
            </div>
          </section>
          <section className="card profile-side-card">
            <div className="panel-heading">
              <h3>Сессияны аяқтау</h3>
              <Icon name="logout" size={18} />
            </div>
            <p>Жұмыс аяқталғаннан кейін аккаунтыңыздан шығыңыз.</p>
            <button className="button secondary" onClick={logout}>
              <Icon name="logout" size={16} />
              Аккаунттан шығу
            </button>
          </section>
        </aside>
      </div>
      <p className="footnote">
        Өзгерістер тек ағымдағы сессияда сақталады. Бетті жаңартқанда бастапқы деректер қалпына
        келеді.
      </p>
    </div>
  );
}

function Toggle({
  label,
  detail,
  value,
  onChange,
}: {
  label: string;
  detail: string;
  value: boolean;
  onChange: () => void;
}) {
  return (
    <div className="setting-row">
      <div>
        <b>{label}</b>
        <p>{detail}</p>
      </div>
      <button
        className={`toggle ${value ? "on" : ""}`}
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={onChange}
      >
        <i />
      </button>
    </div>
  );
}

type Message = { role: "bot" | "user"; text: string };
export function Support() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      text: "Сәлем! Мен Qadam көмекшісімін. Өтінімдер, бос орындар немесе есептер бойынша көмектесейін бе?",
    },
  ]);
  const end = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages, typing, open]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  function send(text: string) {
    if (!text.trim() || typing) return;
    setMessages((previous) => [...previous, { role: "user", text: text.trim() }]);
    setInput("");
    setTyping(true);
    timer.current = setTimeout(() => {
      const q = text.toLowerCase();
      const answer = /өтін|заяв/.test(q)
        ? "Жаңа өтінім үшін «Өтінімдер» бөліміне өтіп, «Жаңа өтінім» батырмасын басыңыз. Бөлімді, лауазымды, адам санын және негіздемені толтырыңыз. Содан кейін «Жіберу» түймесін таңдаңыз."
        : /бос|ваканс|үміт|кандид/.test(q)
          ? "«Бос орындар» бөлімінде лауазымды таңдаңыз. Оң жақта үміткерлер мен іріктеу кезеңдері көрсетіледі. Кезеңді әр үміткердің жанындағы тізімнен өзгертуге болады."
          : /есеп|отч|тапш/.test(q)
            ? "«Тапшылық есебі» бөлімінен қажетті және бар қызметкерлер санын көре аласыз. Бөлім бойынша сүзгіні қолданыңыз. Тапшылық = қажетті сан − бар сан (ең азы 0)."
            : /проф|атын|имя/.test(q)
              ? "Жоғарғы оң жақтағы атыңызды басып, «Менің профилім» бөлімін ашыңыз. «Профильді өңдеу» арқылы мәліметтерді өзгертуге болады. Демо өзгерістер тек осы сессияда сақталады."
              : "Мен демо режимінде HR жұмыс кеңістігі бойынша көмектесемін. Өтінім жасау, үміткерлерді басқару, тапшылық есебі немесе профиль туралы сұраңыз. Нақты Gemini API бұл прототипке қосылмаған.";
      setMessages((previous) => [...previous, { role: "bot", text: answer }]);
      setTyping(false);
    }, 1100);
  }
  return (
    <div className="support-widget">
      {open && (
        <section
          className="support-window"
          role="dialog"
          aria-modal="false"
          aria-label="Gemini Support"
        >
          <div className="support-header">
            <span className="ai-avatar">
              <Icon name="spark" size={23} />
            </span>
            <div>
              <h2>Gemini Support</h2>
              <p>
                <i />
                Онлайн · демо-көмекші
              </p>
            </div>
            <button className="icon-button" onClick={() => setOpen(false)} aria-label="Чатты жабу">
              <Icon name="close" />
            </button>
          </div>
          <div className="chat-disclaimer">
            <Icon name="shield" size={13} />
            Демо режим · Gemini API қосылмаған
          </div>
          <div className="chat-messages" role="log" aria-live="polite">
            <span className="chat-today">БҮГІН</span>
            {messages.map((message, i) => (
              <div className={`chat-message ${message.role}`} key={i}>
                {message.role === "bot" && (
                  <span className="chat-bot-avatar">
                    <Icon name="spark" size={14} />
                  </span>
                )}
                <div>{message.text}</div>
              </div>
            ))}
            {typing && (
              <div className="chat-message bot">
                <span className="chat-bot-avatar">
                  <Icon name="spark" size={14} />
                </span>
                <div className="typing" aria-label="Көмекші жауап жазып жатыр">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}
            <div ref={end} />
          </div>
          {messages.length === 1 && (
            <div className="chat-prompts">
              {["Өтінімді қалай жасаймын?", "Тапшылық есебі"].map((q) => (
                <button key={q} onClick={() => send(q)}>
                  {q}
                  <Icon name="arrow" size={14} />
                </button>
              ))}
            </div>
          )}
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              aria-label="Хабарлама"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Сұрағыңызды жазыңыз…"
              maxLength={2000}
            />
            <button type="submit" disabled={!input.trim() || typing} aria-label="Жіберу">
              <Icon name="send" size={18} />
            </button>
          </form>
          <div className="chat-footer">Qadam workspace · AI support interface</div>
        </section>
      )}
      <button
        className={`support-launcher ${open ? "is-open" : ""}`}
        aria-expanded={open}
        aria-label={open ? "Қолдауды жабу" : "Gemini Support ашу"}
        onClick={() => setOpen(!open)}
      >
        <Icon name={open ? "close" : "spark"} size={22} />
        {!open && (
          <>
            <span>Көмек керек пе?</span>
            <i />
          </>
        )}
      </button>
    </div>
  );
}
