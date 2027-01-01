import { useEffect, useState } from "react";
import { Building2, ClipboardList, Users, Wallet, Languages, HardHat, ShieldCheck, LogOut, RefreshCw } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "./lib/supabase";

type Company = {
  id: string;
  legal_name: string;
  trade_name: string | null;
  tax_id: string | null;
  email: string | null;
  status: "pending" | "active" | "suspended" | "rejected";
  created_at: string;
};

const words = {
  pt: {
    tag: "GESTÃO INTELIGENTE DE OBRAS", headline: "Gestão clara. Obras sob controle.",
    desc: "Empresas, obras, equipes e resultados em um só lugar.", modules: "Módulos da plataforma",
    company: "Empresas", projects: "Obras", team: "Equipes", finance: "Financeiro",
    companyD: "Cadastro e administração de empresas", projectsD: "Planejamento e acompanhamento de obras",
    teamD: "Colaboradores e equipes de trabalho", financeD: "Entradas, saídas e visão financeira",
    safe: "Acesso protegido por empresa", demo: "Configure a conexão Supabase para acessar o painel.",
    ready: "Conexão com Supabase detectada", foot: "Plataforma independente • IGARACON é a primeira empresa cliente.",
    login: "Acesso administrativo", email: "E-mail", password: "Senha", enter: "Entrar",
    invalid: "Informe seu e-mail e senha.", authError: "Não foi possível entrar. Confira os dados e tente novamente.",
    denied: "Este usuário não possui autorização de administrador da plataforma.",
    companies: "Empresas cadastradas", refresh: "Atualizar", logout: "Sair", pending: "Pendente",
    active: "Ativa", suspended: "Suspensa", rejected: "Rejeitada", approve: "Aprovar empresa",
    suspend: "Suspender", reactivate: "Reativar", reject: "Rejeitar", empty: "Nenhuma empresa cadastrada.",
    loadError: "Não foi possível carregar as empresas.", actionError: "Não foi possível alterar o status.",
    created: "Cadastro em", legal: "Razão social", cnpj: "CNPJ", noEmail: "Sem e-mail informado",
    onlyOwner: "Área exclusiva do administrador central."
  },
  en: {
    tag: "SMART CONSTRUCTION MANAGEMENT", headline: "Clear management. Projects under control.",
    desc: "Companies, projects, teams and results in one place.", modules: "Platform modules",
    company: "Companies", projects: "Projects", team: "Teams", finance: "Finance",
    companyD: "Company registration and administration", projectsD: "Project planning and tracking",
    teamD: "Employees and work teams", financeD: "Income, expenses and financial overview",
    safe: "Company-scoped protected access", demo: "Configure the Supabase connection to access the dashboard.",
    ready: "Supabase connection detected", foot: "Independent platform • IGARACON is the first client company.",
    login: "Administrator access", email: "Email", password: "Password", enter: "Sign in",
    invalid: "Enter your email and password.", authError: "Sign-in failed. Check your details and try again.",
    denied: "This user is not authorized as platform administrator.",
    companies: "Registered companies", refresh: "Refresh", logout: "Sign out", pending: "Pending",
    active: "Active", suspended: "Suspended", rejected: "Rejected", approve: "Approve company",
    suspend: "Suspend", reactivate: "Reactivate", reject: "Reject", empty: "No companies registered.",
    loadError: "Could not load companies.", actionError: "Could not change status.",
    created: "Registered", legal: "Legal name", cnpj: "Tax ID", noEmail: "No email provided",
    onlyOwner: "Central administrator area only."
  }
};

export default function App() {
  const [lang, setLang] = useState<"pt" | "en">("pt");
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("rep.izettle.al@gmail.com");
  const [password, setPassword] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const t = words[lang];

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthorized(false);
      setCompanies([]);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    setAuthorized(session.user.app_metadata?.platform_role === "owner");
  }, [session]);

  async function loadCompanies() {
    if (!supabase) return;
    setLoading(true);
    setMessage("");
    const { data, error } = await supabase.from("companies")
      .select("id,legal_name,trade_name,tax_id,email,status,created_at")
      .order("created_at", { ascending: false });
    if (error) setMessage(t.loadError);
    else setCompanies((data ?? []) as Company[]);
    setLoading(false);
  }

  useEffect(() => {
    if (authorized) void loadCompanies();
  }, [authorized]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !email.trim() || !password) { setMessage(t.invalid); return; }
    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setMessage(t.authError);
    setLoading(false);
  }

  async function changeStatus(company: Company, status: Company["status"]) {
    if (!supabase) return;
    setLoading(true);
    setMessage("");
    const { error } = await supabase.from("companies").update({ status }).eq("id", company.id);
    if (error) setMessage(t.actionError);
    else {
      await supabase.from("platform_audit_log").insert({
        actor_user_id: session?.user.id,
        action: "company_status_changed",
        target_type: "company",
        target_id: company.id,
        details: { from: company.status, to: status }
      });
      await loadCompanies();
    }
    setLoading(false);
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setPassword("");
  }

  const items = [
    { I: Building2, n: t.company, d: t.companyD },
    { I: ClipboardList, n: t.projects, d: t.projectsD },
    { I: Users, n: t.team, d: t.teamD },
    { I: Wallet, n: t.finance, d: t.financeD }
  ];

  const statusLabel = (status: Company["status"]) => t[status];
  return <main>
    <header>
      <a className="brand"><span className="mark"><HardHat /></span><span><b>igaraPrumo</b><small>{t.tag}</small></span></a>
      <button onClick={() => setLang(lang === "pt" ? "en" : "pt")}><Languages size={17} />{lang.toUpperCase()}</button>
    </header>
    <section className="hero">
      <span className="eyebrow">{t.tag}</span><h1>{t.headline}</h1><p>{t.desc}</p>
      <div className="state"><i className={supabaseConfigured ? "on" : ""} />{supabaseConfigured ? t.ready : t.demo}</div>
      <Building2 className="hero-icon" />
    </section>
    {!session && <section className="login-panel">
      <div className="section-title"><h2>{t.login}</h2><span><ShieldCheck size={14} /> {t.onlyOwner}</span></div>
      {!supabaseConfigured ? <p>{t.demo}</p> : <form onSubmit={signIn}>
        <label>{t.email}<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>{t.password}<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        <button className="primary" disabled={loading}>{loading ? "..." : t.enter}</button>
      </form>}
      {message && <p className="notice">{message}</p>}
    </section>}
    {session && !authorized && <section className="login-panel"><p className="notice">{t.denied}</p><button onClick={signOut}><LogOut size={16}/>{t.logout}</button></section>}
    {session && authorized && <section className="admin-panel">
      <div className="section-title"><h2>{t.companies}</h2><div className="actions"><button onClick={() => void loadCompanies()} disabled={loading}><RefreshCw size={15}/>{t.refresh}</button><button onClick={signOut}><LogOut size={15}/>{t.logout}</button></div></div>
      {message && <p className="notice">{message}</p>}
      {companies.length === 0 && !loading ? <p>{t.empty}</p> : <div className="company-list">{companies.map(company => <article className="company" key={company.id}>
        <div className="company-info"><h3>{company.trade_name || company.legal_name}</h3><p>{t.legal}: {company.legal_name}</p><p>{t.cnpj}: {company.tax_id || "—"} • {company.email || t.noEmail}</p><small>{t.created}: {new Date(company.created_at).toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US")}</small></div>
        <div className="company-controls"><span className={"status " + company.status}>{statusLabel(company.status)}</span>
          {company.status === "pending" && <><button className="primary" disabled={loading} onClick={() => void changeStatus(company,"active")}>{t.approve}</button><button disabled={loading} onClick={() => void changeStatus(company,"rejected")}>{t.reject}</button></>}
          {company.status === "active" && <button disabled={loading} onClick={() => void changeStatus(company,"suspended")}>{t.suspend}</button>}
          {company.status === "suspended" && <button className="primary" disabled={loading} onClick={() => void changeStatus(company,"active")}>{t.reactivate}</button>}
        </div>
      </article>)}</div>}
    </section>}
    {!session && <section><div className="section-title"><h2>{t.modules}</h2><span>ESTRUTURA INICIAL</span></div><div className="grid">{items.map(({ I, n, d }) => <article key={n}><div className="tile"><I /></div><h3>{n}</h3><p>{d}</p></article>)}</div></section>}
    <aside><ShieldCheck /><div><b>{t.safe}</b><p>{supabaseConfigured ? t.ready : t.demo}</p></div></aside>
    <footer>{t.foot}</footer>
  </main>;
}
