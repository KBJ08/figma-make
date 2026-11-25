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

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("bekzhan@company.kz");
  const [password, setPassword] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    onLogin();
  }

  return (
    <main className="login">
      <form className="login-form" onSubmit={submit}>
        <div className="brand">КАДР ТАПШЫЛЫҒЫ</div>
        <h2>Жүйеге кіру</h2>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="bekzhan@company.kz"
          />
        </label>
        <label>
          Құпиясөз
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Кемінде 8 таңба"
          />
        </label>
        <Button type="submit">Кіру</Button>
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
}: {
  go: (page: Page) => void;
  onNew: () => void;
  requests: RequestItem[];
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
            <strong>16</strong>
            <span className="metric-context">қызметкер</span>
          </div>
          <small>қызметкер жетіспейді (қажет 58, бар 42)</small>
        </div>
        <div className="card stat">
          <div className="stat-top">
            <span>Ашық бос орындар</span>
            <span className="metric-icon">
              <Icon name="briefcase" />
            </span>
          </div>
          <div className="metric-value">
            <strong>6</strong>
            <span className="metric-tag">Іріктеу жүріп жатыр</span>
          </div>
          <small>14 үміткер іріктеуде</small>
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

const vacancyData = [
  { role: "Backend әзірлеуші", department: "IT бөлімі", spots: 2, candidates: 4 },
  { role: "Станок операторы", department: "Өндіріс", spots: 5, candidates: 5 },
  { role: "Бухгалтер", department: "Қаржы", spots: 2, candidates: 3 },
  { role: "QA инженері", department: "IT бөлімі", spots: 1, candidates: 2 },
];
const candidates = [
  ["Нұрлан Сәрсенов", "nurlan.s@mail.kz", "15.11.2026", "Сұхбат"],
  ["Әсел Мұратова", "asel.m@mail.kz", "16.11.2026", "Ұсыныс"],
  ["Ержан Ахметов", "erzhan.a@mail.kz", "17.11.2026", "Өтініш"],
  ["Динара Қасымова", "dinara.k@mail.kz", "18.11.2026", "Өтініш"],
];

function Vacancies() {
  const [selected, setSelected] = useState(0);
  const [showAdd, setShowAdd] = useState<"vacancy" | "candidate" | null>(null);
  const [items, setItems] = useState(vacancyData);
  const [people, setPeople] = useState<Record<number, string[][]>>({});
  const vacancy = items[selected];
  const visibleCandidates =
    people[selected] ?? candidates.slice(0, Math.min(vacancy.candidates, 4));
  return (
    <>
      <PageHeader
        title="Бос орындар және үміткерлер"
        action="Бос орын құру"
        onAction={() => setShowAdd("vacancy")}
      />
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
                  { key: "email", label: "Email", type: "email" },
                ]
          }
          save={(data) => {
            if (showAdd === "vacancy") {
              setItems([
                ...items,
                {
                  role: data.role,
                  department: data.department,
                  spots: Number(data.spots),
                  candidates: 0,
                },
              ]);
              setSelected(items.length);
            } else {
              setPeople({
                ...people,
                [selected]: [...visibleCandidates, [data.name, data.email, "19.11.2026", "Өтініш"]],
              });
              setItems(
                items.map((item, index) =>
                  index === selected ? { ...item, candidates: item.candidates + 1 } : item,
                ),
              );
            }
          }}
        />
      )}
      <div className="vacancy-layout">
        <section className="card vacancy-list">
          <h3>Ашық бос орындар (6)</h3>
          {items.map((item, index) => (
            <button
              className={selected === index ? "active" : ""}
              key={item.role}
              onClick={() => setSelected(index)}
            >
              <b>{item.role}</b>
              <span>
                {item.department} · {item.spots} орын · {item.candidates} үміткер
              </span>
            </button>
          ))}
        </section>
        <section className="card candidate-card">
          <div className="candidate-head">
            <div>
              <h2>{vacancy.role}</h2>
              <p>
                {vacancy.department} · негіз: <span className="record-link">RQ-0412</span> · ашылған
                19.11.2026
              </p>
            </div>
            <Button onClick={() => setShowAdd("candidate")}>Үміткерді тіркеу</Button>
          </div>
          <div className="candidate-table">
            <div className="candidate-row head">
              <b>АТЫ-ЖӨНІ</b>
              <b>EMAIL</b>
              <b>ӨТІНІШ КҮНІ</b>
              <b>КЕЗЕҢ</b>
            </div>
            {visibleCandidates.map((item, candidateIndex) => (
              <div className="candidate-row" key={`${selected}-${item[1]}-${candidateIndex}`}>
                <span>{item[0]}</span>
                <span>{item[1]}</span>
                <span>{item[2]}</span>
                <select
                  aria-label={`${item[0]}: іріктеу кезеңі`}
                  value={item[3]}
                  onChange={(event) =>
                    setPeople({
                      ...people,
                      [selected]: visibleCandidates.map((candidate, index) =>
                        index === candidateIndex
                          ? [...candidate.slice(0, 3), event.target.value]
                          : candidate,
                      ),
                    })
                  }
                >
                  <option>Өтініш</option>
                  <option>Сұхбат</option>
                  <option>Ұсыныс</option>
                  <option>Қабылданды</option>
                </select>
              </div>
            ))}
          </div>
          <p className="candidate-note">
            Кезеңдер: Өтініш, Сұхбат, Ұсыныс, Қабылданды. Демонстрациялық деректер.
          </p>
        </section>
      </div>
    </>
  );
}

const reportRows = [
  ["IT бөлімі", "Backend әзірлеуші", 8, 5],
  ["IT бөлімі", "QA инженері", 4, 3],
  ["Қаржы бөлімі", "Бухгалтер", 6, 4],
  ["Өндіріс", "Станок операторы", 30, 22],
  ["Өндіріс", "Қауіпсіздік инженері", 3, 3],
  ["Маркетинг", "SMM маманы", 3, 2],
  ["Заң бөлімі", "Заңгер", 4, 3],
] as const;

function Report() {
  const [department, setDepartment] = useState("Барлық бөлімдер");
  const rows = reportRows.filter(
    (row) => department === "Барлық бөлімдер" || row[0] === department,
  );
  return (
    <>
      <PageHeader title="Кадр тапшылығы есебі" />
      <div className="filters report-filters">
        <select value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option>Барлық бөлімдер</option>
          <option>IT бөлімі</option>
          <option>Қаржы бөлімі</option>
          <option>Өндіріс</option>
          <option>Маркетинг</option>
          <option>Заң бөлімі</option>
        </select>
        <select>
          <option>Барлық лауазымдар</option>
          <option>Backend әзірлеуші</option>
          <option>QA инженері</option>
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
            {rows.map((row) => {
              const missing = Math.max(0, row[2] - row[3]);
              return (
                <tr key={row[1]}>
                  <td>{row[0]}</td>
                  <td>{row[1]}</td>
                  <td>{row[2]}</td>
                  <td>{row[3]}</td>
                  <td className={missing ? "shortage" : "no-shortage"}>
                    {missing > 0 && <i style={{ width: `${missing * 8}px` }} />}
                    {missing}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {department === "Барлық бөлімдер" && (
            <tfoot>
              <tr>
                <td colSpan={2}>Барлығы</td>
                <td>58</td>
                <td>42</td>
                <td>16</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      <p className="footnote">
        Тапшылық = қажетті сан − қолда бар сан. Теріс мән 0 деп алынады. Деректер демонстрациялық,
        есептеу прототипте модельденген.
      </p>
    </>
  );
}

function Users() {
  const [roles, setRoles] = useState([
    "HR маманы",
    "Бөлім басшысы",
    "Бөлім басшысы",
    "Жүйе әкімшісі",
    "Бөлім басшысы",
  ]);
  const [notice, setNotice] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [users, setUsers] = useState([
    ["Бекжан Ж.", "bekzhan@company.kz", "HR бөлімі", "Белсенді"],
    ["Дәурен Төлеген", "dauren@company.kz", "IT бөлімі", "Белсенді"],
    ["Берік Нұрланов", "berik@company.kz", "Өндіріс", "Белсенді"],
    ["Мақсат Қасенов", "maksat@company.kz", "IT бөлімі", "Белсенді"],
    ["Гүлнар Жақыпова", "gulnar@company.kz", "Қаржы бөлімі", "Өшірілген"],
  ]);
  return (
    <>
      <PageHeader
        title="Пайдаланушылар"
        action="Пайдаланушы қосу"
        onAction={() => setShowAdd(true)}
      />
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
          save={(data) => {
            setUsers([...users, [data.name, data.email, data.department, "Белсенді"]]);
            setRoles([...roles, data.role]);
            setNotice("Пайдаланушы демо сессияға қосылды.");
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
              <tr key={user[1]}>
                <td>{user[0]}</td>
                <td>{user[1]}</td>
                <td>{user[2]}</td>
                <td>
                  <select
                    value={roles[index]}
                    onChange={(e) =>
                      setRoles(roles.map((role, i) => (i === index ? e.target.value : role)))
                    }
                  >
                    <option>HR маманы</option>
                    <option>Бөлім басшысы</option>
                    <option>Жүйе әкімшісі</option>
                  </select>
                </td>
                <td>
                  <span className={`pill ${user[3] === "Белсенді" ? "approved" : "disabled"}`}>
                    {user[3]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">Рөлді тек жүйе әкімшісі өзгерте алады. Демонстрациялық деректер.</p>
    </>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(true);
  const [page, setPage] = useState<Page>("dashboard");
  const [startNew, setStartNew] = useState(false);
  const [person, setPerson] = useState(initialPerson);
  const [requests, setRequests] = useState<RequestItem[]>(fallbackRequests);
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

  useEffect(() => {
    fetchRequests();
  }, []);

  function navigate(next: Page) {
    setStartNew(false);
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function logout() {
    setLoggedIn(false);
    setPage("dashboard");
  }
  if (!loggedIn)
    return (
      <>
        <Login onLogin={() => setLoggedIn(true)} />
        <Support />
      </>
    );
  return (
    <div className="app-shell">
      <Topbar page={page} go={navigate} person={person} logout={logout} />
      <main className="content" key={page}>
        {page === "dashboard" && (
          <Dashboard
            go={navigate}
            requests={requests}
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
        {page === "vacancies" && <Vacancies />}
        {page === "report" && <Report />}
        {page === "users" && <Users />}
        {page === "profile" && <ProfilePage person={person} update={setPerson} logout={logout} />}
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
