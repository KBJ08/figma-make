import { FormEvent, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
import {
  Icon,
  Topbar,
  WorkforceVisual,
  ProfilePage,
  Support,
  RecordDialog,
  initialPerson,
  type Person,
} from "./Workspace";

type Page = "dashboard" | "requests" | "vacancies" | "report" | "users" | "profile";
type Status = "Қаралуда" | "Жіберілді" | "Бекітілді" | "Қайтарылды";

type RequestItem = {
  id: string;
  dbId?: number;
  department: string;
  role: string;
  count: number;
  priority: string;
  status: Status;
  date: string;
  fullName?: string;
  contact?: string;
  salary?: number | null;
  resumeText?: string;
  hrReply?: string;
};

type CorvannRow = {
  id: number;
  created_at: string;
  position: string | null;
  full_name: string | null;
  contact: string | null;
  resume_text: string | null;
  salary: number | null;
  status: string | null;
  hr_reply: string | null;
};

type VacancyRecord = {
  id?: number;
  code: string;
  role: string;
  department: string;
  spots: number;
  openedDate: string;
  status: string;
};

type CandidateRecord = {
  id?: number;
  vacancyId?: number;
  vacancyKey: string;
  fullName: string;
  contact: string;
  appliedDate: string;
  stage: string;
  comment: string;
};

type ShortageRowItem = {
  id?: number;
  department: string;
  role: string;
  needed: number;
  current: number;
  status: string;
  notes: string;
};

type AppUserRow = {
  id?: number;
  fullName: string;
  email: string;
  department: string;
  role: string;
  status: string;
};

const fallbackRequests: RequestItem[] = [
  {
    id: "RQ-0412",
    department: "IT бөлімі",
    role: "Backend әзірлеуші",
    count: 2,
    priority: "Жоғары",
    status: "Қаралуда",
    date: "18.11.2026",
  },
  {
    id: "RQ-0411",
    department: "Өндіріс",
    role: "Станок операторы",
    count: 5,
    priority: "Жоғары",
    status: "Жіберілді",
    date: "17.11.2026",
  },
  {
    id: "RQ-0410",
    department: "Қаржы",
    role: "Бухгалтер",
    count: 2,
    priority: "Орташа",
    status: "Бекітілді",
    date: "12.11.2026",
  },
  {
    id: "RQ-0409",
    department: "Маркетинг",
    role: "SMM маманы",
    count: 1,
    priority: "Төмен",
    status: "Қайтарылды",
    date: "10.11.2026",
  },
  {
    id: "RQ-0408",
    department: "Заң бөлімі",
    role: "Заңгер",
    count: 1,
    priority: "Орташа",
    status: "Жіберілді",
    date: "09.11.2026",
  },
  {
    id: "RQ-0407",
    department: "IT бөлімі",
    role: "QA инженері",
    count: 1,
    priority: "Орташа",
    status: "Бекітілді",
    date: "05.11.2026",
  },
];

const defaultVacancies: VacancyRecord[] = [
  {
    code: "VC-101",
    role: "Backend әзірлеуші",
    department: "IT бөлімі",
    spots: 2,
    openedDate: "19.11.2026",
    status: "Ашық",
  },
  {
    code: "VC-102",
    role: "Станок операторы",
    department: "Өндіріс",
    spots: 5,
    openedDate: "18.11.2026",
    status: "Ашық",
  },
  {
    code: "VC-103",
    role: "Бухгалтер",
    department: "Қаржы",
    spots: 2,
    openedDate: "16.11.2026",
    status: "Ашық",
  },
  {
    code: "VC-104",
    role: "QA инженері",
    department: "IT бөлімі",
    spots: 1,
    openedDate: "15.11.2026",
    status: "Ашық",
  },
];

const defaultCandidates: CandidateRecord[] = [
  {
    vacancyKey: "VC-101",
    fullName: "Нұрлан Сәрсенов",
    contact: "nurlan.s@mail.kz",
    appliedDate: "15.11.2026",
    stage: "Сұхбат",
    comment: "",
  },
  {
    vacancyKey: "VC-101",
    fullName: "Әсел Мұратова",
    contact: "asel.m@mail.kz",
    appliedDate: "16.11.2026",
    stage: "Ұсыныс",
    comment: "",
  },
  {
    vacancyKey: "VC-102",
    fullName: "Ержан Ахметов",
    contact: "erzhan.a@mail.kz",
    appliedDate: "17.11.2026",
    stage: "Өтініш",
    comment: "",
  },
  {
    vacancyKey: "VC-103",
    fullName: "Динара Қасымова",
    contact: "dinara.k@mail.kz",
    appliedDate: "18.11.2026",
    stage: "Өтініш",
    comment: "",
  },
];

const defaultReportRows: ShortageRowItem[] = [
  { department: "IT бөлімі", role: "Backend әзірлеуші", needed: 8, current: 5, status: "Өзекті", notes: "" },
  { department: "IT бөлімі", role: "QA инженері", needed: 4, current: 3, status: "Өзекті", notes: "" },
  { department: "Қаржы бөлімі", role: "Бухгалтер", needed: 6, current: 4, status: "Өзекті", notes: "" },
  { department: "Өндіріс", role: "Станок операторы", needed: 30, current: 22, status: "Өзекті", notes: "" },
  { department: "Өндіріс", role: "Қауіпсіздік инженері", needed: 3, current: 3, status: "Жабық", notes: "" },
  { department: "Маркетинг", role: "SMM маманы", needed: 3, current: 2, status: "Өзекті", notes: "" },
  { department: "Заң бөлімі", role: "Заңгер", needed: 4, current: 3, status: "Өзекті", notes: "" },
];

const defaultAppUsers: AppUserRow[] = [
  { fullName: "Бекжан Ж.", email: "bekzhan@company.kz", department: "HR бөлімі", role: "HR маманы", status: "Белсенді" },
  { fullName: "Дәурен Төлеген", email: "dauren@company.kz", department: "IT бөлімі", role: "Бөлім басшысы", status: "Белсенді" },
  { fullName: "Берік Нұрланов", email: "berik@company.kz", department: "Өндіріс", role: "Бөлім басшысы", status: "Белсенді" },
  { fullName: "Мақсат Қасенов", email: "maksat@company.kz", department: "IT бөлімі", role: "Жүйе әкімшісі", status: "Белсенді" },
  { fullName: "Гүлнар Жақыпова", email: "gulnar@company.kz", department: "Қаржы бөлімі", role: "Бөлім басшысы", status: "Өшірілген" },
];

function normalizeStatus(raw: string | null): Status {
  if (raw === "Қаралуда" || raw === "Жіберілді" || raw === "Бекітілді" || raw === "Қайтарылды") {
    return raw;
  }
  if (raw === "reviewed") return "Жіберілді";
  if (raw === "accepted") return "Бекітілді";
  if (raw === "rejected") return "Қайтарылды";
  return "Қаралуда";
}

function parseCorvannRow(row: CorvannRow): RequestItem {
  const rawPosition = row.position || "IT бөлімі · Маман";
  const parts = rawPosition.split("·").map((s) => s.trim());
  const department = parts.length > 1 ? parts[0] : "IT бөлімі";
  const role = parts.length > 1 ? parts.slice(1).join(" · ") : rawPosition;

  const parsedDate = row.created_at ? new Date(row.created_at) : new Date();
  const formattedDate = Number.isNaN(parsedDate.getTime())
    ? "19.11.2026"
    : parsedDate.toLocaleDateString("ru-RU");

  return {
    id: `RQ-${String(row.id).padStart(4, "0")}`,
    dbId: row.id,
    department,
    role,
    count: 1,
    priority: "Жоғары",
    status: normalizeStatus(row.status),
    date: formattedDate,
    fullName: row.full_name ?? undefined,
    contact: row.contact ?? undefined,
    salary: row.salary,
    resumeText: row.resume_text ?? undefined,
    hrReply: row.hr_reply ?? undefined,
  };
}

function StatusPill({ status }: { status: Status }) {
  return (
    <span
      className={`pill ${status === "Қаралуда" ? "waiting" : status === "Жіберілді" ? "sent" : status === "Бекітілді" ? "approved" : "returned"}`}
    >
      {status}
    </span>
  );
}

function Button({
  children,
  secondary = false,
  danger = false,
  onClick,
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode;
  secondary?: boolean;
  danger?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`button${secondary ? " secondary" : ""}${danger ? " danger" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Login({
  onLogin,
}: {
  onLogin: (payload: { email: string; fullName?: string; department?: string }) => void;
}) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("HR бөлімі");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    const cleanEmail = email.trim();
    const cleanName = fullName.trim();

    if (isRegister && !cleanName) {
      setErrorMsg("Аты-жөніңізді енгізіңіз.");
      return;
    }
    if (!cleanEmail) {
      setErrorMsg("Email енгізіңіз.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Құпиясөз кемінде 8 таңбадан тұруы тиіс.");
      return;
    }
    if (isRegister && password !== confirmPassword) {
      setErrorMsg("Енгізілген құпиясөздер сәйкес келмейді.");
      return;
    }

    setLoading(true);

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            department,
          },
        },
      });

      if (error) {
        setLoading(false);
        setErrorMsg("Тіркелу қатесі: " + error.message);
        return;
      }

      await supabase.from("users").insert([
        {
          full_name: cleanName,
          email: cleanEmail,
          department,
          role_name: "HR маманы",
          status: "Белсенді",
        },
      ]);

      setLoading(false);

      if (data.session) {
        onLogin({
          email: data.user?.email || cleanEmail,
          fullName: cleanName,
          department,
        });
      } else {
        setInfoMsg("Аккаунт сәтті құрылды! Енді сол email мен құпиясөзбен кіре аласыз.");
        setIsRegister(false);
        setPassword("");
        setConfirmPassword("");
      }
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    setLoading(false);

    if (error) {
      if (error.message.toLowerCase().includes("invalid login credentials")) {
        setErrorMsg("Email немесе құпиясөз қате! Қайта тексеріңіз.");
      } else if (error.message.toLowerCase().includes("email not confirmed")) {
        setErrorMsg("Email расталмаған. Supabase-та Confirm email өшіріңіз немесе поштаны тексеріңіз.");
      } else {
        setErrorMsg("Кіру қатесі: " + error.message);
      }
      return;
    }

    if (data.user) {
      const meta = (data.user.user_metadata || {}) as { full_name?: string; department?: string };
      onLogin({
        email: data.user.email || cleanEmail,
        fullName: meta.full_name,
        department: meta.department,
      });
    }
  }

  return (
    <main className="login">
      <form className="login-form" onSubmit={submit}>
        <div className="brand">КАДР ТАПШЫЛЫҒЫ</div>
        <h2>{isRegister ? "Жаңа аккаунт жасау" : "Жүйеге кіру"}</h2>

        {errorMsg && <div className="notice error">{errorMsg}</div>}
        {infoMsg && <div className="notice success">{infoMsg}</div>}

        {isRegister && (
          <>
            <label>
              Аты-жөні
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setErrorMsg("");
                }}
                placeholder="Мысалы: Бекжан Жеңісұлы"
              />
            </label>
            <label>
              Бөлім
              <select value={department} onChange={(e) => setDepartment(e.target.value)}>
                <option>HR бөлімі</option>
                <option>IT бөлімі</option>
                <option>Өндіріс</option>
                <option>Қаржы бөлімі</option>
                <option>Маркетинг</option>
                <option>Заң бөлімі</option>
              </select>
            </label>
          </>
        )}

        <label>
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrorMsg("");
            }}
            placeholder="bekzhan@company.kz"
          />
        </label>

        <label>
          Құпиясөз
          <input
            type="password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrorMsg("");
            }}
            placeholder="Кемінде 8 таңба"
          />
        </label>

        {isRegister && (
          <label>
            Құпиясөзді қайталаңыз
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrorMsg("");
              }}
              placeholder="Құпиясөзді қайта енгізіңіз"
            />
          </label>
        )}

        <Button type="submit" disabled={loading}>
          {loading ? "Күте тұрыңыз..." : isRegister ? "Аккаунт жасау" : "Кіру"}
        </Button>

        <button
          type="button"
          className="text-link"
          style={{ marginTop: "14px", justifyContent: "center", width: "100%" }}
          onClick={() => {
            setIsRegister(!isRegister);
            setErrorMsg("");
            setInfoMsg("");
          }}
        >
          {isRegister ? "Аккаунтыңыз бар ма? Кіру" : "Аккаунт жоқ па? Жаңа аккаунт жасау"}
        </button>
      </form>
    </main>
  );
}

function PageHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      {action && <Button onClick={onAction}>{action}</Button>}
    </header>
  );
}

function Dashboard({
  go,
  onNew,
  requests,
  vacanciesCount,
  candidatesCount,
  totalShortage,
  totalNeeded,
  totalCurrent,
}: {
  go: (page: Page) => void;
  onNew: () => void;
  requests: RequestItem[];
  vacanciesCount: number;
  candidatesCount: number;
  totalShortage: number;
  totalNeeded: number;
  totalCurrent: number;
}) {
  const shortages = [
    ["Өндіріс", 8],
    ["IT бөлімі", 4],
    ["Қаржы", 2],
    ["Маркетинг", 1],
    ["Заң бөлімі", 1],
  ] as const;

  return (
    <>
      <div className="dashboard-heading">
        <div className="section-eyebrow">
          ЖҰМЫС КЕҢІСТІГІ <span>/</span> БАСТЫ ПАНЕЛЬ
        </div>
        <span className="today-label">
          <Icon name="clock" size={14} />
          19 қараша, 2026
        </span>
      </div>
      <section className="welcome-hero">
        <div className="welcome-copy">
          <span className="hero-eyebrow">
            <i />
            КОМАНДАҢЫЗДЫҢ БОЛАШАҒЫ ОСЫНДА
          </span>
          <h1>
            Мықты команда.
            <br />
            <span>Жаңа мүмкіндіктер.</span>
          </h1>
          <p>
            Кадр қажеттілігін жоспарлаңыз, дұрыс адамдарды табыңыз.
            <br className="wide-break" />
            Барлық HR үдерістері — бір жұмыс кеңістігінде.
          </p>
          <div className="hero-actions">
            <button className="button" onClick={onNew}>
              <Icon name="plus" size={17} />
              Жаңа өтінім
              <Icon name="arrow" size={17} />
            </button>
            <button className="hero-link" onClick={() => go("report")}>
              Тапшылық есебін көру
              <Icon name="arrow" size={17} />
            </button>
          </div>
          <div className="hero-trust">
            <span className="tiny-avatars">
              <i>БЖ</i>
              <i>ДТ</i>
              <i>БН</i>
            </span>
            <span>Бір команда. Ортақ мақсат.</span>
          </div>
        </div>
        <WorkforceVisual />
      </section>
      <div className="section-heading">
        <div>
          <h2>Бүгінгі көрсеткіштер</h2>
          <span>Командаңыздың жағдайы — бір қарағанда</span>
        </div>
        <span className="live-label">
          <i />
          Ағымдағы шолу
        </span>
      </div>
      <section className="stats">
        <div className="card stat">
          <div className="stat-top">
            <span>Кадр тапшылығы</span>
            <span className="metric-icon">
              <Icon name="users" />
            </span>
          </div>
          <div className="metric-value">
            <strong>{totalShortage}</strong>
            <span className="metric-context">қызметкер</span>
          </div>
          <small>
            қызметкер жетіспейді (қажет {totalNeeded}, бар {totalCurrent})
          </small>
        </div>
        <div className="card stat">
          <div className="stat-top">
            <span>Ашық бос орындар</span>
            <span className="metric-icon">
              <Icon name="briefcase" />
            </span>
          </div>
          <div className="metric-value">
            <strong>{vacanciesCount}</strong>
            <span className="metric-tag">Іріктеу жүріп жатыр</span>
          </div>
          <small>{candidatesCount} үміткер іріктеуде</small>
        </div>
        <div className="card stat">
          <div className="stat-top">
            <span>Қарауды күтетін өтінімдер</span>
            <span className="metric-icon">
              <Icon name="clock" />
            </span>
          </div>
          <div className="metric-value">
            <strong>{requests.filter((r) => r.status === "Қаралуда").length}</strong>
            <span className="metric-context">өтінім</span>
          </div>
          <small>Supabase (corvann) базасынан</small>
        </div>
      </section>
      <section className="dashboard-grid">
        <div className="card dashboard-card">
          <div className="panel-heading">
            <div>
              <h3>Бөлімдер бойынша тапшылық</h3>
              <p>Қосымша қызметкер қажеттілігі</p>
            </div>
            <span className="subtle-icon">
              <Icon name="chart" size={18} />
            </span>
          </div>
          <div className="bars">
            {shortages.map(([label, value]) => (
              <div className="bar-row" key={label}>
                <span>{label}</span>
                <div>
                  <i style={{ width: `${(value / 8) * 100}%` }} />
                </div>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <button className="text-link" onClick={() => go("report")}>
            Толық есепті ашу <Icon name="arrow" size={15} />
          </button>
        </div>
        <div className="card dashboard-card">
          <div className="panel-heading">
            <div>
              <h3>Соңғы өтінімдер</h3>
              <p>Өтінімдердегі соңғы өзгерістер</p>
            </div>
            <span className="soft-badge">Барлығы {requests.length}</span>
          </div>
          <div className="recent">
            {requests.slice(0, 4).map((request) => (
              <button key={request.id} onClick={() => go("requests")}>
                <span className="recent-file">
                  <Icon name="file" size={17} />
                </span>
                <b>
                  {request.role}
                  <small>
                    {request.id}
                    {request.fullName ? ` · ${request.fullName}` : ` · ${request.count} қызметкер`}
                  </small>
                </b>
                <StatusPill status={request.status} />
              </button>
            ))}
          </div>
          <button className="text-link" onClick={() => go("requests")}>
            Барлық өтінімдер <Icon name="arrow" size={15} />
          </button>
        </div>
      </section>
    </>
  );
}

function Requests({
  startNew = false,
  requests,
  loading,
  dbError,
  onRefresh,
}: {
  startNew?: boolean;
  requests: RequestItem[];
  loading: boolean;
  dbError: string | null;
  onRefresh: () => Promise<void>;
}) {
  const [mode, setMode] = useState<"list" | "new" | "detail">(startNew ? "new" : "list");
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("Барлық бөлімдер");
  const [status, setStatus] = useState("Барлық мәртебелер");

  useEffect(() => {
    if (startNew) setMode("new");
  }, [startNew]);

  const filtered = useMemo(
    () =>
      requests.filter(
        (item) =>
          (department === "Барлық бөлімдер" || item.department === department) &&
          (status === "Барлық мәртебелер" || item.status === status) &&
          (item.role.toLowerCase().includes(query.toLowerCase()) ||
            item.id.toLowerCase().includes(query.toLowerCase()) ||
            (item.fullName ?? "").toLowerCase().includes(query.toLowerCase())),
      ),
    [department, query, status, requests],
  );

  if (mode === "new")
    return (
      <NewRequest
        onCancel={() => setMode("list")}
        onSubmit={async (createdId) => {
          await onRefresh();
          setMode("list");
          setNotice(
            `Өтінім сақталды (${createdId ?? "Supabase"}). HR қарауына қолжетімді.`,
          );
        }}
      />
    );
  if (mode === "detail" && selectedRequest)
    return (
      <RequestDetail
        request={selectedRequest}
        onBack={() => setMode("list")}
        onDone={async (message) => {
          await onRefresh();
          setNotice(message);
          setMode("list");
        }}
      />
    );
  return (
    <>
      <PageHeader title="Өтінімдер" action="Жаңа өтінім" onAction={() => setMode("new")} />
      {dbError && (
        <div className="notice error">
          Supabase қатесі: {dbError}
          <button aria-label="Хабарламаны жабу" onClick={() => setNotice("")}>
            ×
          </button>
        </div>
      )}
      {notice && (
        <div className="notice success">
          {notice}
          <button aria-label="Хабарламаны жабу" onClick={() => setNotice("")}>
            ×
          </button>
        </div>
      )}
      <div className="filters">
        <input
          aria-label="Іздеу"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Лауазым, үміткер немесе нөмір бойынша іздеу"
        />
        <select
          aria-label="Бөлім"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        >
          <option>Барлық бөлімдер</option>
          <option>IT бөлімі</option>
          <option>Өндіріс</option>
          <option>Қаржы</option>
          <option>Маркетинг</option>
          <option>Заң бөлімі</option>
        </select>
        <select aria-label="Мәртебе" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Барлық мәртебелер</option>
          <option>Қаралуда</option>
          <option>Жіберілді</option>
          <option>Бекітілді</option>
          <option>Қайтарылды</option>
        </select>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>НӨМІР</th>
              <th>БӨЛІМ</th>
              <th>ЛАУАЗЫМ / ҮМІТКЕР</th>
              <th>САНЫ</th>
              <th>БАСЫМДЫҚ</th>
              <th>МӘРТЕБЕ</th>
              <th>КҮНІ</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((request) => (
              <tr
                key={request.id}
                onClick={() => {
                  setSelectedRequest(request);
                  setMode("detail");
                }}
              >
                <td>
                  <button className="record-link">{request.id}</button>
                </td>
                <td>{request.department}</td>
                <td>
                  {request.role}
                  {request.fullName ? ` · ${request.fullName}` : ""}
                </td>
                <td>{request.count}</td>
                <td>{request.priority}</td>
                <td>
                  <StatusPill status={request.status} />
                </td>
                <td>{request.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="empty">Деректер жүктелуде...</div>}
        {!loading && !filtered.length && (
          <div className="empty">Сұрауыңызға сәйкес өтінім табылмады.</div>
        )}
      </div>
      <p className="footnote">{filtered.length} жазба көрсетілді.</p>
    </>
  );
}

function NewRequest({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (createdId?: string) => Promise<void> | void;
}) {
  const [department, setDepartment] = useState("IT бөлімі");
  const [role, setRole] = useState("Backend әзірлеуші");
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [salary, setSalary] = useState("");
  const [count, setCount] = useState("1");
  const [priority, setPriority] = useState("Жоғары");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const invalidCount = submitted && Number(count) < 1;
  const invalidReason = submitted && !reason.trim();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    setSaveError(null);
    if (Number(count) < 1 || !reason.trim()) return;

    setSaving(true);
    const { data, error } = await supabase
      .from("corvann")
      .insert([
        {
          position: `${department} · ${role} (${priority})`,
          full_name: fullName.trim() || "HR өтінім",
          contact: contact.trim() || null,
          resume_text: reason.trim(),
          salary: salary.trim() ? Number(salary) : null,
          status: "Қаралуда",
        },
      ])
      .select("id")
      .single();
    setSaving(false);

    if (error) {
      setSaveError(error.message);
      return;
    }

    await onSubmit(data?.id ? `RQ-${String(data.id).padStart(4, "0")}` : undefined);
  }

  return (
    <>
      <button className="back-link" onClick={onCancel}>
        Өтінімдер тізімі
      </button>
      <h1 className="standalone-title">Кадр қажеттілігіне жаңа өтінім</h1>
      <form className="card request-form" onSubmit={submit}>
        {saveError && <div className="notice error">Сақтау қатесі: {saveError}</div>}
        {submitted && (invalidCount || invalidReason) && (
          <div className="notice error">
            Өтінім сақталмады. Қызыл түспен белгіленген өрістерді түзетіңіз.
          </div>
        )}
        <div className="form-grid">
          <label>
            Бөлім
            <select value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option>IT бөлімі</option>
              <option>Өндіріс</option>
              <option>Қаржы</option>
              <option>Маркетинг</option>
              <option>Заң бөлімі</option>
            </select>
          </label>
          <label>
            Лауазым
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option>Backend әзірлеуші</option>
              <option>QA инженері</option>
              <option>Станок операторы</option>
              <option>Бухгалтер</option>
              <option>SMM маманы</option>
              <option>Заңгер</option>
            </select>
          </label>
          <label>
            Үміткердің аты-жөні (немесе жауапты)
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Мысалы: Әлихан Сәтбаев"
            />
          </label>
          <label>
            Байланыс (телефон / email / Telegram)
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="+7 777 000 00 00"
            />
          </label>
          <label>
            Күтілетін жалақы (₸)
            <input
              type="number"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="Мысалы: 450000"
            />
          </label>
          <label>
            Қажетті адам саны
            <input
              className={invalidCount ? "invalid" : ""}
              type="number"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
            {invalidCount && <em>Адам саны оң бүтін сан болуы тиіс (1, 2, 3...)</em>}
          </label>
          <label>
            Басымдық
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option>Жоғары</option>
              <option>Орташа</option>
              <option>Төмен</option>
            </select>
          </label>
          <label className="full">
            Түйіндеме / Негіздеме
            <textarea
              className={invalidReason ? "invalid" : ""}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Тәжірибе, дағдылар немесе неге қосымша қызметкер қажет?"
            />
            {invalidReason && <em>Түйіндеме немесе негіздемені толтырыңыз</em>}
          </label>
        </div>
        <div className="form-actions">
          <Button type="submit" disabled={saving}>
            {saving ? "Сақталуда..." : "Жіберу"}
          </Button>
          <Button secondary onClick={onCancel}>
            Бас тарту
          </Button>
        </div>
      </form>
    </>
  );
}

function RequestDetail({
  request,
  onBack,
  onDone,
}: {
  request: RequestItem;
  onBack: () => void;
  onDone: (message: string) => Promise<void> | void;
}) {
  const [comment, setComment] = useState(request.hrReply ?? "");
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);

  async function updateDecision(nextStatus: Status, successText: string) {
    if (nextStatus === "Қайтарылды" && !comment.trim()) {
      setError(true);
      return;
    }
    setSaving(true);
    if (request.dbId) {
      const { error: updateErr } = await supabase
        .from("corvann")
        .update({
          status: nextStatus,
          hr_reply: comment.trim() || null,
        })
        .eq("id", request.dbId);

      if (updateErr) {
        setSaving(false);
        alert("Қате: " + updateErr.message);
        return;
      }
    }
    setSaving(false);
    await onDone(successText);
  }

  return (
    <>
      <button className="back-link" onClick={onBack}>
        Өтінімдер тізімі
      </button>
      <div className="detail-title">
        <h1>Өтінім {request.id}</h1>
        <StatusPill status={request.status} />
      </div>
      <div className="detail-layout">
        <section className="card detail-card">
          <div className="detail-fields">
            <div>
              <span>БӨЛІМ</span>
              <b>{request.department}</b>
            </div>
            <div>
              <span>ЛАУАЗЫМ</span>
              <b>{request.role}</b>
            </div>
            <div>
              <span>ҮМІТКЕР / ӨТІНІМ БЕРУШІ</span>
              <b>{request.fullName ?? "Дәурен Т., бөлім басшысы"}</b>
            </div>
            <div>
              <span>БАЙЛАНЫС</span>
              <b>{request.contact ?? "Көрсетілмеген"}</b>
            </div>
            <div>
              <span>КҮТІЛЕТІН ЖАЛАҚЫ</span>
              <b>{request.salary ? `${request.salary} ₸` : "Көрсетілмеген"}</b>
            </div>
            <div>
              <span>ЖІБЕРІЛГЕН КҮНІ</span>
              <b>{request.date}</b>
            </div>
            <div className="full">
              <span>ТҮЙІНДЕМЕ / НЕГІЗДЕМЕ</span>
              <b>
                {request.resumeText ??
                  "Жаңа мобильді қосымша жобасы желтоқсанда басталады. Қазіргі командада 5 әзірлеуші бар, жоспар бойынша 8 қажет."}
              </b>
            </div>
          </div>
          <label>
            HR жауабы / түсініктеме (қайтару кезінде міндетті)
            <textarea
              className={error ? "invalid" : ""}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                setError(false);
              }}
              placeholder="Үміткерге немесе бөлімге жауап жазыңыз..."
            />
            {error && <em>Қайтару себебін енгізіңіз</em>}
          </label>
          <div className="form-actions">
            <Button
              disabled={saving}
              onClick={() => updateDecision("Бекітілді", `${request.id} өтінімі бекітілді.`)}
            >
              Бекіту
            </Button>
            <Button
              danger
              disabled={saving}
              onClick={() =>
                updateDecision("Қайтарылды", `${request.id} өтінімі түзетуге қайтарылды.`)
              }
            >
              Қайтару
            </Button>
          </div>
        </section>
        <aside className="card history">
          <h3>Мәртебе тарихы</h3>
          <ul>
            <li className="done">
              <b>Тіркелді</b>
              <span>{request.date}</span>
            </li>
            <li className="current">
              <b>{request.status}</b>
              <span>{request.hrReply ? `Жауап: ${request.hrReply}` : "HR қарауында"}</span>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}

function Vacancies({
  vacancies,
  candidates,
  onReload,
}: {
  vacancies: VacancyRecord[];
  candidates: CandidateRecord[];
  onReload: () => Promise<void>;
}) {
  const [selected, setSelected] = useState(0);
  const [showAdd, setShowAdd] = useState<"vacancy" | "candidate" | null>(null);
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const safeIndex = vacancies.length > 0 ? Math.min(selected, vacancies.length - 1) : 0;
  const currentVacancy = vacancies[safeIndex] ?? defaultVacancies[0];

  const vacancyCandidates = useMemo(
    () =>
      candidates.filter((c) => {
        if (currentVacancy.id && c.vacancyId) return c.vacancyId === currentVacancy.id;
        return c.vacancyKey === currentVacancy.code;
      }),
    [candidates, currentVacancy],
  );

  return (
    <>
      <PageHeader
        title="Бос орындар және үміткерлер"
        action="Бос орын құру"
        onAction={() => setShowAdd("vacancy")}
      />
      {errorMsg && (
        <div className="notice error">
          Supabase қатесі: {errorMsg}
          <button onClick={() => setErrorMsg("")}>×</button>
        </div>
      )}
      {notice && (
        <div className="notice success">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}
      {showAdd && (
        <RecordDialog
          title={showAdd === "vacancy" ? "Бос орын құру" : "Үміткерді тіркеу"}
          close={() => setShowAdd(null)}
          fields={
            showAdd === "vacancy"
              ? [
                  { key: "role", label: "Лауазым" },
                  {
                    key: "department",
                    label: "Бөлім",
                    options: ["IT бөлімі", "Өндіріс", "Қаржы", "Маркетинг", "Заң бөлімі"],
                  },
                  { key: "spots", label: "Орын саны", type: "number" },
                ]
              : [
                  { key: "name", label: "Аты-жөні" },
                  { key: "email", label: "Байланыс / Email" },
                ]
          }
          save={async (data) => {
            setErrorMsg("");
            if (showAdd === "vacancy") {
              const code = `VC-${String(100 + vacancies.length + 1)}`;
              const openedDate = new Date().toLocaleDateString("ru-RU");
              const { error } = await supabase.from("vacancies").insert([
                {
                  code,
                  title: data.role,
                  department: data.department,
                  status: "Ашық",
                  opened_date: openedDate,
                },
              ]);
              if (error) {
                setErrorMsg(error.message);
                return;
              }
              await onReload();
              setSelected(0);
              setNotice("Жаңа бос орын Supabase базасына сақталды.");
            } else {
              const { error } = await supabase.from("candidates").insert([
                {
                  vacancy_id: currentVacancy.id ?? null,
                  full_name: data.name,
                  contact: data.email,
                  stage: "Өтініш",
                  comment: `Бос орын: ${currentVacancy.code} (${currentVacancy.role})`,
                },
              ]);
              if (error) {
                setErrorMsg(error.message);
                return;
              }
              await onReload();
              setNotice("Үміткер Supabase базасына тіркелді.");
            }
          }}
        />
      )}
      <div className="vacancy-layout">
        <section className="card vacancy-list">
          <h3>Бос орындар ({vacancies.length})</h3>
          {vacancies.map((item, index) => {
            const countForVacancy = candidates.filter((c) =>
              item.id && c.vacancyId ? c.vacancyId === item.id : c.vacancyKey === item.code,
            ).length;
            return (
              <button
                className={safeIndex === index ? "active" : ""}
                key={`${item.code}-${item.role}-${index}`}
                onClick={() => setSelected(index)}
              >
                <b>{item.role}</b>
                <span>
                  {item.department} · {item.spots} орын · {countForVacancy} үміткер
                </span>
              </button>
            );
          })}
        </section>
        <section className="card candidate-card">
          <div className="candidate-head">
            <div>
              <h2>{currentVacancy.role}</h2>
              <p>
                {currentVacancy.department} · код:{" "}
                <span className="record-link">{currentVacancy.code}</span> · ашылған{" "}
                {currentVacancy.openedDate}
              </p>
            </div>
            <Button onClick={() => setShowAdd("candidate")}>Үміткерді тіркеу</Button>
          </div>
          <div className="candidate-table">
            <div className="candidate-row head">
              <b>АТЫ-ЖӨНІ</b>
              <b>БАЙЛАНЫС / EMAIL</b>
              <b>ӨТІНІШ КҮНІ</b>
              <b>КЕЗЕҢ</b>
            </div>
            {vacancyCandidates.length > 0 ? (
              vacancyCandidates.map((item, candidateIndex) => (
                <div
                  className="candidate-row"
                  key={`${safeIndex}-${item.contact}-${candidateIndex}`}
                >
                  <span>{item.fullName}</span>
                  <span>{item.contact}</span>
                  <span>{item.appliedDate}</span>
                  <select
                    aria-label={`${item.fullName}: іріктеу кезеңі`}
                    value={item.stage}
                    onChange={async (event) => {
                      const nextStage = event.target.value;
                      if (item.id) {
                        const { error } = await supabase
                          .from("candidates")
                          .update({ stage: nextStage })
                          .eq("id", item.id);
                        if (error) {
                          setErrorMsg(error.message);
                          return;
                        }
                        await onReload();
                      }
                    }}
                  >
                    <option>Өтініш</option>
                    <option>Сұхбат</option>
                    <option>Ұсыныс</option>
                    <option>Қабылданды</option>
                  </select>
                </div>
              ))
            ) : (
              <div className="empty">Бұл бос орынға әлі үміткер тіркелмеген.</div>
            )}
          </div>
          <p className="candidate-note">
            Кезеңдер: Өтініш, Сұхбат, Ұсыныс, Қабылданды. Деректер Supabase (vacancies,
            candidates) кестелерінде сақталады.
          </p>
        </section>
      </div>
    </>
  );
}

function Report({
  rows,
  onReload,
}: {
  rows: ShortageRowItem[];
  onReload: () => Promise<void>;
}) {
  const [department, setDepartment] = useState("Барлық бөлімдер");
  const [roleFilter, setRoleFilter] = useState("Барлық лауазымдар");
  const [showAdd, setShowAdd] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const filtered = useMemo(
    () =>
      rows.filter(
        (row) =>
          (department === "Барлық бөлімдер" || row.department === department) &&
          (roleFilter === "Барлық лауазымдар" || row.role === roleFilter),
      ),
    [department, roleFilter, rows],
  );

  const totalNeeded = filtered.reduce((acc, r) => acc + r.needed, 0);
  const totalCurrent = filtered.reduce((acc, r) => acc + r.current, 0);
  const totalMissing = filtered.reduce((acc, r) => acc + Math.max(0, r.needed - r.current), 0);

  return (
    <>
      <PageHeader
        title="Кадр тапшылығы есебі"
        action="Есеп жазбасын қосу"
        onAction={() => setShowAdd(true)}
      />
      {errorMsg && (
        <div className="notice error">
          Supabase қатесі: {errorMsg}
          <button onClick={() => setErrorMsg("")}>×</button>
        </div>
      )}
      {notice && (
        <div className="notice success">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}
      {showAdd && (
        <RecordDialog
          title="Тапшылық есебіне жазба қосу"
          close={() => setShowAdd(false)}
          fields={[
            {
              key: "department",
              label: "Бөлім",
              options: ["IT бөлімі", "Қаржы бөлімі", "Өндіріс", "Маркетинг", "Заң бөлімі"],
            },
            { key: "role", label: "Лауазым" },
            { key: "needed", label: "Қажетті саны", type: "number" },
            { key: "current", label: "Қолда бары", type: "number" },
          ]}
          save={async (data) => {
            const needed = Number(data.needed) || 0;
            const current = Number(data.current) || 0;
            const deficit = Math.max(0, needed - current);
            const { error } = await supabase.from("shortage_reports").insert([
              {
                title: `${data.department} — ${data.role}`,
                department: data.department,
                deficit_count: deficit,
                status: deficit > 0 ? "Өзекті" : "Жабық",
                notes: `Қажетті: ${needed}, Бар: ${current}`,
              },
            ]);
            if (error) {
              setErrorMsg(error.message);
              return;
            }
            await onReload();
            setNotice("Тапшылық есебі Supabase базасына сақталды.");
          }}
        />
      )}
      <div className="filters report-filters">
        <select value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option>Барлық бөлімдер</option>
          <option>IT бөлімі</option>
          <option>Қаржы бөлімі</option>
          <option>Өндіріс</option>
          <option>Маркетинг</option>
          <option>Заң бөлімі</option>
        </select>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option>Барлық лауазымдар</option>
          {Array.from(new Set(rows.map((r) => r.role))).map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>
      <div className="table-card report-table">
        <table>
          <thead>
            <tr>
              <th>БӨЛІМ</th>
              <th>ЛАУАЗЫМ</th>
              <th>ҚАЖЕТТІ</th>
              <th>БАР</th>
              <th>ЖЕТІСПЕЙДІ</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, idx) => {
              const missing = Math.max(0, row.needed - row.current);
              return (
                <tr key={`${row.department}-${row.role}-${idx}`}>
                  <td>{row.department}</td>
                  <td>{row.role}</td>
                  <td>{row.needed}</td>
                  <td>{row.current}</td>
                  <td className={missing ? "shortage" : "no-shortage"}>
                    {missing > 0 && <i style={{ width: `${missing * 8}px` }} />}
                    {missing}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2}>Барлығы</td>
              <td>{totalNeeded}</td>
              <td>{totalCurrent}</td>
              <td>{totalMissing}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="footnote">
        Тапшылық = қажетті сан − қолда бар сан. Теріс мән 0 деп алынады. Деректер
        shortage_reports кестесімен синхрондалады.
      </p>
    </>
  );
}

function Users() {
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [users, setUsers] = useState<AppUserRow[]>(defaultAppUsers);

  async function loadUsers() {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      setErrorMsg(error.message);
      return;
    }
    if (data && data.length > 0) {
      setUsers(
        data.map((u: any) => ({
          id: u.id,
          fullName: u.full_name,
          email: u.email,
          department: u.department,
          role: u.role_name,
          status: u.status,
        })),
      );
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <>
      <PageHeader
        title="Пайдаланушылар"
        action="Пайдаланушы қосу"
        onAction={() => setShowAdd(true)}
      />
      {errorMsg && (
        <div className="notice error">
          Supabase қатесі: {errorMsg}
          <button onClick={() => setErrorMsg("")}>×</button>
        </div>
      )}
      {showAdd && (
        <RecordDialog
          title="Пайдаланушы қосу"
          close={() => setShowAdd(false)}
          fields={[
            { key: "name", label: "Аты-жөні" },
            { key: "email", label: "Email", type: "email" },
            {
              key: "department",
              label: "Бөлім",
              options: ["HR бөлімі", "IT бөлімі", "Өндіріс", "Қаржы бөлімі"],
            },
            { key: "role", label: "Рөл", options: ["HR маманы", "Бөлім басшысы", "Жүйе әкімшісі"] },
          ]}
          save={async (data) => {
            setErrorMsg("");
            const { error } = await supabase.from("users").insert([
              {
                full_name: data.name,
                email: data.email,
                department: data.department,
                role_name: data.role,
                status: "Белсенді",
              },
            ]);
            if (error) {
              setErrorMsg(error.message);
              return;
            }
            await loadUsers();
            setNotice("Пайдаланушы Supabase базасына сақталды.");
          }}
        />
      )}
      {notice && (
        <div className="notice success">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}
      <div className="table-card users-table">
        <table>
          <thead>
            <tr>
              <th>АТЫ-ЖӨНІ</th>
              <th>EMAIL</th>
              <th>БӨЛІМ</th>
              <th>РӨЛ</th>
              <th>КҮЙІ</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={`${user.email}-${index}`}>
                <td>{user.fullName}</td>
                <td>{user.email}</td>
                <td>{user.department}</td>
                <td>
                  <select
                    value={user.role}
                    onChange={async (e) => {
                      const nextRole = e.target.value;
                      setUsers(users.map((u, i) => (i === index ? { ...u, role: nextRole } : u)));
                      if (user.id) {
                        const { error } = await supabase
                          .from("users")
                          .update({ role_name: nextRole })
                          .eq("id", user.id);
                        if (error) setErrorMsg(error.message);
                      }
                    }}
                  >
                    <option>HR маманы</option>
                    <option>Бөлім басшысы</option>
                    <option>Жүйе әкімшісі</option>
                  </select>
                </td>
                <td>
                  <span className={`pill ${user.status === "Белсенді" ? "approved" : "disabled"}`}>
                    {user.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">Рөлді тек жүйе әкімшісі өзгерте алады. Деректер Supabase базасында сақталады.</p>
    </>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState<Page>("dashboard");
  const [startNew, setStartNew] = useState(false);
  const [person, setPerson] = useState<Person>(initialPerson);
  const [profileDbId, setProfileDbId] = useState<number | null>(null);

  const [requests, setRequests] = useState<RequestItem[]>(fallbackRequests);
  const [vacancies, setVacancies] = useState<VacancyRecord[]>(defaultVacancies);
  const [candidates, setCandidates] = useState<CandidateRecord[]>(defaultCandidates);
  const [reportRows, setReportRows] = useState<ShortageRowItem[]>(defaultReportRows);

  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  async function fetchRequests() {
    setLoading(true);
    setDbError(null);
    const { data, error } = await supabase
      .from("corvann")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setDbError(error.message);
      setLoading(false);
      return;
    }

    if (data && data.length > 0) {
      setRequests((data as CorvannRow[]).map(parseCorvannRow));
    } else {
      setRequests(fallbackRequests);
    }
    setLoading(false);
  }

  async function fetchAllModules() {
    const [{ data: vacRows }, { data: candRows }, { data: repRows }, { data: profRows }] =
      await Promise.all([
        supabase.from("vacancies").select("*").order("id", { ascending: false }),
        supabase.from("candidates").select("*").order("id", { ascending: false }),
        supabase.from("shortage_reports").select("*").order("id", { ascending: false }),
        supabase.from("profiles").select("*").order("id", { ascending: true }).limit(1),
      ]);

    if (vacRows && vacRows.length > 0) {
      setVacancies(
        vacRows.map((v: any) => ({
          id: v.id,
          code: v.code || `VC-${v.id}`,
          role: v.title || "Маман",
          department: v.department || "IT бөлімі",
          spots: 1,
          openedDate: v.opened_date || "19.11.2026",
          status: v.status || "Ашық",
        })),
      );
    }

    if (candRows && candRows.length > 0) {
      setCandidates(
        candRows.map((c: any) => ({
          id: c.id,
          vacancyId: c.vacancy_id ?? undefined,
          vacancyKey:
            vacRows?.find((v: any) => v.id === c.vacancy_id)?.code ||
            (c.comment?.match(/VC-\d+/)?.[0] ?? "VC-101"),
          fullName: c.full_name || "Үміткер",
          contact: c.contact || "",
          appliedDate: c.created_at
            ? new Date(c.created_at).toLocaleDateString("ru-RU")
            : "19.11.2026",
          stage: c.stage || "Өтініш",
          comment: c.comment || "",
        })),
      );
    }

    if (repRows && repRows.length > 0) {
      const mapped: ShortageRowItem[] = repRows.map((r: any) => {
        const neededMatch = String(r.notes || "").match(/Қажетті:\s*(\d+)/);
        const currentMatch = String(r.notes || "").match(/Бар:\s*(\d+)/);
        const deficit = Number(r.deficit_count) || 0;
        const needed = neededMatch ? Number(neededMatch[1]) : Math.max(deficit, 1);
        const current = currentMatch ? Number(currentMatch[1]) : Math.max(0, needed - deficit);
        const roleName = String(r.title || "").includes("—")
          ? String(r.title).split("—").slice(1).join("—").trim()
          : r.title || "Маман";
        return {
          id: r.id,
          department: r.department || "IT бөлімі",
          role: roleName,
          needed,
          current,
          status: r.status || "Өзекті",
          notes: r.notes || "",
        };
      });
      setReportRows([...mapped, ...defaultReportRows]);
    }

    if (profRows && profRows.length > 0) {
      const p = profRows[0] as any;
      setProfileDbId(p.id);
      setPerson((prev) => ({
        ...prev,
        name: p.full_name || prev.name,
        username: p.username || prev.username,
        email: p.email || prev.email,
        phone: p.phone ?? prev.phone,
        location: p.location || prev.location,
        bio: p.bio ?? prev.bio,
      }));
    }
  }

  async function handleUpdatePerson(nextPerson: Person) {
    setPerson(nextPerson);
    const payload: Record<string, any> = {
      full_name: nextPerson.name,
      username: nextPerson.username,
      role_title: "HR маманы",
      department: "HR бөлімі",
      email: nextPerson.email,
      phone: nextPerson.phone,
      location: nextPerson.location,
      bio: nextPerson.bio,
      updated_at: new Date().toISOString(),
    };

    if (profileDbId) {
      const { error } = await supabase.from("profiles").update(payload).eq("id", profileDbId);
      if (error) {
        alert("Профильді жаңарту қатесі: " + error.message);
      }
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .insert([payload])
      .select("id")
      .single();

    if (error) {
      alert("Профильді сақтау қатесі: " + error.message);
      return;
    }
    if (data?.id) {
      setProfileDbId(data.id);
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setLoggedIn(true);
        const meta = (data.session.user?.user_metadata || {}) as { full_name?: string };
        setPerson((prev) => ({
          ...prev,
          email: data.session?.user?.email || prev.email,
          name: meta.full_name || prev.name,
        }));
      }
    });
    fetchRequests();
    fetchAllModules();
  }, []);

  function navigate(next: Page) {
    setStartNew(false);
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function logout() {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setPage("dashboard");
  }

  if (!loggedIn)
    return (
      <>
        <Login
          onLogin={({ email: userEmail, fullName }) => {
            setPerson((prev) => ({
              ...prev,
              email: userEmail,
              name: fullName || prev.name,
            }));
            setLoggedIn(true);
          }}
        />
        <Support />
      </>
    );

  const totalNeeded = reportRows.reduce((acc, r) => acc + r.needed, 0);
  const totalCurrent = reportRows.reduce((acc, r) => acc + r.current, 0);
  const totalShortage = reportRows.reduce((acc, r) => acc + Math.max(0, r.needed - r.current), 0);

  return (
    <div className="app-shell">
      <Topbar page={page} go={navigate} person={person} logout={logout} />
      <main className="content" key={page}>
        {page === "dashboard" && (
          <Dashboard
            go={navigate}
            requests={requests}
            vacanciesCount={vacancies.length}
            candidatesCount={candidates.length}
            totalShortage={totalShortage}
            totalNeeded={totalNeeded}
            totalCurrent={totalCurrent}
            onNew={() => {
              setStartNew(true);
              setPage("requests");
            }}
          />
        )}
        {page === "requests" && (
          <Requests
            startNew={startNew}
            requests={requests}
            loading={loading}
            dbError={dbError}
            onRefresh={fetchRequests}
          />
        )}
        {page === "vacancies" && (
          <Vacancies
            vacancies={vacancies}
            candidates={candidates}
            onReload={fetchAllModules}
          />
        )}
        {page === "report" && <Report rows={reportRows} onReload={fetchAllModules} />}
        {page === "users" && <Users />}
        {page === "profile" && (
          <ProfilePage person={person} update={handleUpdatePerson} logout={logout} />
        )}
      </main>
      <footer className="workspace-footer">
        <span>
          QADAM<span className="wordmark-dot">.</span>
          <span className="footer-caption">Адамдар. Мүмкіндіктер. Болашақ.</span>
        </span>
        <span>
          <i />
          Qadam жұмыс кеңістігі<span className="footer-year">© 2026 Qadam</span>
        </span>
      </footer>
      <Support />
    </div>
  );
}
