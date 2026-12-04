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

function Login({ onLogin }: { onLogin: (userEmail: string) => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("bekzhan@company.kz");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg("Email енгізіңіз.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Құпиясөз кемінде 8 таңбадан тұруы тиіс.");
      return;
    }

    setLoading(true);

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      });
      setLoading(false);

      if (error) {
        setErrorMsg("Тіркелу қатесі: " + error.message);
        return;
      }

      if (data.session) {
        onLogin(data.user?.email || cleanEmail);
      } else {
        setInfoMsg("Аккаунт құрылды! Енді сол email мен құпиясөзбен кіре аласыз.");
        setIsRegister(false);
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
      } else {
        setErrorMsg("Кіру қатесі: " + error.message);
      }
      return;
    }

    if (data.user) {
      onLogin(data.user.email || cleanEmail);
    }
  }

  return (
    <main className="login">
      <form className="login-form" onSubmit={submit}>
        <div className="brand">КАДР ТАПШЫЛЫҒЫ</div>
        <h2>{isRegister ? "Жаңа аккаунт тіркеу" : "Жүйеге кіру"}</h2>

        {errorMsg && <div className="notice error">{errorMsg}</div>}
        {infoMsg && <div className="notice success">{infoMsg}</div>}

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
        <Button type="submit" disabled={loading}>
          {loading ? "Тексерілуде..." : isRegister ? "Тіркелу" : "Кіру"}
        </Button>

        <button
          type="button"
          className="text-link"
          style={{ marginTop: "12px", justifyContent: "center", width: "100%" }}
          onClick={() => {
            setIsRegister(!isRegister);
            setErrorMsg("");
            setInfoMsg("");
          }}
        >
          {isRegister ? "Аккаунтыңыз бар ма? Кіру" : "Аккаунт жоқ па? Тіркелу"}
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
  onNew:
