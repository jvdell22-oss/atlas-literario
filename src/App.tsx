import { FormEvent, useEffect, useMemo, useState } from "react";

type Book = {
  id: string;
  title: string;
  author: string;
  year: string;
  origin: string;
  category: "brasileiro" | "internacional";
  completedAt: string;
};

type Page = "inicio" | "brasil" | "internacional" | "biblioteca" | "autores" | "cadastro";
type View = "capas" | "lista";

const STORAGE_KEY = "atlas-literario-books-v1";

function readBooks(): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as Book[] : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [page, setPage] = useState<Page>("inicio");
  const [books, setBooks] = useState<Book[]>(readBooks);
  const [view, setView] = useState<View>("capas");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");
  const [origin, setOrigin] = useState("");
  const [category, setCategory] = useState<Book["category"]>("brasileiro");
  const [pending, setPending] = useState<Omit<Book, "id" | "completedAt"> | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  const authors = useMemo(
    () => Array.from(new Set(books.map((book) => book.author.trim()).filter(Boolean))),
    [books]
  );
  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author}`.toLowerCase().includes(query.toLowerCase())
  );

  function startReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !author.trim()) return;
    setPending({
      title: title.trim(),
      author: author.trim(),
      year: year.trim(),
      origin: origin.trim(),
      category,
    });
    setMessage("");
  }

  function confirmBook() {
    if (!pending) return;
    const duplicate = books.some(
      (book) =>
        book.title.toLowerCase() === pending.title.toLowerCase() &&
        book.author.toLowerCase() === pending.author.toLowerCase()
    );
    if (duplicate) {
      setMessage("Esta obra já consta na biblioteca. Não adicionamos duplicatas.");
      return;
    }
    const newBook: Book = {
      ...pending,
      id: crypto.randomUUID(),
      completedAt: new Date().toISOString(),
    };
    setBooks((current) => [newBook, ...current]);
    setPending(null);
    setTitle("");
    setAuthor("");
    setYear("");
    setOrigin("");
    setMessage("Livro adicionado à biblioteca.");
    setPage("biblioteca");
  }

  function removeBook(id: string) {
    if (window.confirm("Deseja remover esta obra da biblioteca?")) {
      setBooks((current) => current.filter((book) => book.id !== id));
    }
  }

  const navItems: { id: Page; label: string }[] = [
    { id: "inicio", label: "Visão geral" },
    { id: "brasil", label: "Brasil" },
    { id: "internacional", label: "Internacional" },
    { id: "biblioteca", label: "Biblioteca" },
    { id: "autores", label: "Autores" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); setPage("inicio"); }}>
          <span className="brand-mark">A</span>
          <span><strong>Atlas Literário</strong><small>Seu percurso pela literatura</small></span>
        </a>
        <nav aria-label="Navegação principal">
          <span className="nav-caption">BIBLIOTECA</span>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-link ${page === item.id ? "active" : ""}`}
              onClick={() => { setPage(item.id); setMessage(""); }}
            >
              {item.label}
            </button>
          ))}
          <span className="nav-caption nav-spacer">GERENCIAMENTO</span>
          <button className={`nav-link ${page === "cadastro" ? "active" : ""}`} onClick={() => setPage("cadastro")}>
            + Adicionar livro
          </button>
        </nav>
        <div className="sidebar-note">Protótipo inicial · dados salvos neste navegador</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand">Atlas Literário</div>
          <span className="topbar-label">ACERVO PESSOAL</span>
        </header>

        {page === "inicio" && (
          <section className="page-content">
            <div className="page-heading">
              <div><p className="eyebrow">PAINEL</p><h1>Visão geral</h1><p className="muted">Acompanhe sua trajetória de leitura.</p></div>
              <button className="primary-button" onClick={() => setPage("cadastro")}>+ Adicionar obra</button>
            </div>
            <div className="stats-grid">
              <Stat label="Livros concluídos" value={books.length} />
              <Stat label="Autores" value={authors.length} />
              <Stat label="Origens registradas" value={new Set(books.map((b) => b.origin).filter(Boolean)).size} />
            </div>
            <div className="section-grid">
              <MapPreview title="Brasil" subtitle="Autores por estado de nascimento" description="A distribuição será preenchida conforme os dados geográficos dos autores forem confirmados." onClick={() => setPage("brasil")} />
              <MapPreview title="Internacional" subtitle="Autores por país de nascimento" description="Explore a presença de autores de diferentes países no seu acervo." onClick={() => setPage("internacional")} />
            </div>
            <section className="panel">
              <div className="panel-heading"><div><h2>Adicionados recentemente</h2><p className="muted">Suas últimas obras cadastradas.</p></div><button className="text-button" onClick={() => setPage("biblioteca")}>Ver biblioteca →</button></div>
              {books.length === 0 ? <EmptyState text="Sua biblioteca ainda está vazia. Cadastre o primeiro livro para começar." /> : (
                <div className="recent-list">{books.slice(0, 4).map((book) => <BookRow key={book.id} book={book} />)}</div>
              )}
            </section>
          </section>
        )}

        {page === "brasil" && (
          <section className="page-content">
            <Heading eyebrow="MAPA LITERÁRIO" title="Brasil" subtitle="Autores brasileiros organizados pelo estado de nascimento." />
            <MapDetail title="Distribuição por estado" description="O mapa geográfico será conectado depois que definirmos a fonte dos dados e a forma de confirmar o local de nascimento de cada autor." />
            <div className="stats-grid two">
              <Stat label="Autores brasileiros" value={new Set(books.filter((b) => b.category === "brasileiro").map((b) => b.author)).size} />
              <Stat label="Estados / origens informadas" value={new Set(books.filter((b) => b.category === "brasileiro" && b.origin).map((b) => b.origin)).size} />
            </div>
            <section className="panel"><h2>Obras brasileiras</h2>{books.filter((b) => b.category === "brasileiro").length ? books.filter((b) => b.category === "brasileiro").map((b) => <BookRow key={b.id} book={b} />) : <EmptyState text="Ainda não há obras brasileiras cadastradas." />}</section>
          </section>
        )}

        {page === "internacional" && (
          <section className="page-content">
            <Heading eyebrow="MAPA LITERÁRIO" title="Internacional" subtitle="Autores estrangeiros organizados por país de nascimento." />
            <MapDetail title="Distribuição mundial" description="A visualização por país será alimentada pelos dados biográficos confirmados dos autores." />
            <div className="stats-grid two">
              <Stat label="Autores internacionais" value={new Set(books.filter((b) => b.category === "internacional").map((b) => b.author)).size} />
              <Stat label="Países / origens informadas" value={new Set(books.filter((b) => b.category === "internacional" && b.origin).map((b) => b.origin)).size} />
            </div>
            <section className="panel"><h2>Obras internacionais</h2>{books.filter((b) => b.category === "internacional").length ? books.filter((b) => b.category === "internacional").map((b) => <BookRow key={b.id} book={b} />) : <EmptyState text="Ainda não há obras internacionais cadastradas." />}</section>
          </section>
        )}

        {page === "biblioteca" && (
          <section className="page-content">
            <div className="page-heading"><div><p className="eyebrow">ACERVO</p><h1>Biblioteca</h1><p className="muted">{books.length} obras concluídas.</p></div><button className="primary-button" onClick={() => setPage("cadastro")}>+ Adicionar obra</button></div>
            <div className="library-toolbar">
              <input className="search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por título ou autor..." />
              <div className="view-toggle"><button className={view === "capas" ? "selected" : ""} onClick={() => setView("capas")}>Capas</button><button className={view === "lista" ? "selected" : ""} onClick={() => setView("lista")}>Lista</button></div>
            </div>
            {filteredBooks.length === 0 ? <EmptyState text={books.length ? "Nenhum livro corresponde à busca." : "Sua biblioteca está vazia. Adicione uma obra concluída para começar."} action={!books.length ? <button className="primary-button" onClick={() => setPage("cadastro")}>Cadastrar primeiro livro</button> : undefined} /> :
              view === "capas" ? <div className="book-grid">{filteredBooks.map((book) => <article className="book-card" key={book.id}><div className="cover-placeholder"><span>✧</span><small>{book.author}</small></div><strong>{book.title}</strong><span className="muted small">{book.author}</span><button className="remove-button" onClick={() => removeBook(book.id)}>Remover</button></article>)}</div> :
              <div className="panel table-panel"><div className="table-head"><span>OBRA</span><span>AUTOR</span><span>ANO</span><span>ORIGEM</span><span></span></div>{filteredBooks.map((book) => <div className="table-row" key={book.id}><strong>{book.title}</strong><span>{book.author}</span><span>{book.year || "—"}</span><span>{book.origin || "—"}</span><button className="remove-button" onClick={() => removeBook(book.id)}>Remover</button></div>)}</div>
            }
          </section>
        )}

        {page === "autores" && (
          <section className="page-content">
            <Heading eyebrow="PESSOAS E OBRAS" title="Autores" subtitle="Cada autor aparece uma única vez, mesmo que você tenha lido várias obras." />
            {authors.length === 0 ? <EmptyState text="Os perfis dos autores aparecerão aqui depois que você cadastrar livros." action={<button className="primary-button" onClick={() => setPage("cadastro")}>Adicionar uma obra</button>} /> :
              <div className="author-grid">{authors.map((name) => {
                const works = books.filter((b) => b.author === name);
                return <article className="panel author-card" key={name}><div className="avatar">{name.charAt(0).toUpperCase()}</div><div><h2>{name}</h2><p className="muted small">{works[0].origin || "Origem não informada"}</p><span className="tag">{works.length} {works.length === 1 ? "obra" : "obras"} lidas</span></div><div className="author-works">{works.map((b) => <span key={b.id}>{b.title}</span>)}</div></article>;
              })}</div>
            }
          </section>
        )}

        {page === "cadastro" && (
          <section className="page-content narrow">
            <Heading eyebrow="NOVO REGISTRO" title="Adicionar uma obra" subtitle="Informe os dados básicos. Depois, confira as informações antes de salvar." />
            <form className="panel form-panel" onSubmit={startReview}>
              <label>Título do livro<input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: São Bernardo" /></label>
              <label>Autor<input required value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Ex.: Graciliano Ramos" /></label>
              <div className="form-row"><label>Ano de publicação<input value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" placeholder="Ex.: 1934" /></label><label>Origem de nascimento<input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Ex.: Alagoas, Brasil" /></label></div>
              <label>Categoria do autor<select value={category} onChange={(e) => setCategory(e.target.value as Book["category"])}><option value="brasileiro">Brasileiro</option><option value="internacional">Internacional</option></select></label>
              <p className="form-hint">A pesquisa automática de dados bibliográficos ainda será integrada. Por enquanto, você pode inserir e conferir os dados manualmente.</p>
              <button className="primary-button full" type="submit">Conferir registro</button>
            </form>
            {pending && <section className="panel review-panel"><span className="eyebrow">REVISÃO DO REGISTRO</span><h2>{pending.title}</h2><p className="muted">{pending.author}</p><div className="review-data"><span>Ano de publicação</span><strong>{pending.year || "Não informado"}</strong><span>Local de nascimento</span><strong>{pending.origin || "Não informado"}</strong><span>Categoria</span><strong>{pending.category === "brasileiro" ? "Brasileiro" : "Internacional"}</strong></div><p className="form-hint">Confirme os dados antes de incluir a obra. Você poderá removê-la da biblioteca se precisar corrigir algo.</p><button className="primary-button full" onClick={confirmBook}>Confirmar e adicionar à biblioteca</button><button className="secondary-button full" onClick={() => setPending(null)}>Voltar e editar</button></section>}
            {message && <p className="success-message">{message}</p>}
          </section>
        )}
        <footer className="footer">ATLAS LITERÁRIO <span>·</span> PROTÓTIPO 0.1</footer>
      </main>
    </div>
  );
}

function Heading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{subtitle}</p></div></div>;
}
function Stat({ label, value }: { label: string; value: number }) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>;
}
function MapPreview({ title, subtitle, description, onClick }: { title: string; subtitle: string; description: string; onClick: () => void }) {
  return <button className="map-preview panel" onClick={onClick}><div className="map-art"><div className="map-dots">·　· ·　　· ·<br />　·　· ·　·<br />·　　·　 · ·</div><span>MAPA</span></div><div className="map-copy"><div><h2>{title}</h2><p className="muted small">{subtitle}</p></div><p className="muted small">{description}</p><span className="text-button">Explorar →</span></div></button>;
}
function MapDetail({ title, description }: { title: string; description: string }) {
  return <div className="panel map-detail"><div className="map-art large"><div className="map-dots">·　· ·　　· ·<br />　·　· ·　·<br />·　　·　 · ·</div><span>MAPA</span></div><div><h2>{title}</h2><p className="muted">{description}</p><div className="legend"><span>Menos autores</span><i></i><i></i><i></i><i></i><span>Mais autores</span></div></div></div>;
}
function EmptyState({ text, action }: { text: string; action?: React.ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">▤</div><p>{text}</p>{action}</div>;
}
function BookRow({ book }: { book: Book }) {
  return <div className="book-row"><div className="mini-cover">▤</div><div><strong>{book.title}</strong><p className="muted small">{book.author}</p></div><span className="muted small">{book.year || "—"}</span></div>;
}
