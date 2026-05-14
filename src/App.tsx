import { useEffect, useMemo, useState } from 'react';
import {
  BUDGETS,
  MOVIE_THEMES,
  MOVIE_TYPES,
  OFFICE_TIERS,
  type BudgetLevel,
  type Employee,
  type GameState,
  type Movie,
  type MovieTheme,
  type MovieType,
  createInitialState,
  fireEmployee,
  formatDate,
  formatMoney,
  getMatchHint,
  getMatchMultiplier,
  getOffice,
  getQualityLabel,
  recruitEmployee,
  setSpeed,
  startMovie,
  tickDay,
  upgradeOffice,
} from './game/engine';
import { OfficeCanvas } from './game/OfficeCanvas';

const DEFAULT_MOVIE_NAME = '像素片场';

type ModalKey = 'recruit' | 'production' | 'movies' | 'team' | 'boxOffice' | 'office' | 'festival' | 'log';

const MODAL_TITLES: Record<ModalKey, string> = {
  recruit: '招聘市场',
  production: '电影制作',
  movies: '片单',
  team: '员工团队',
  boxOffice: '票房榜单',
  office: '办公室升级',
  festival: '电影节',
  log: '经营日志',
};

export function App() {
  const [game, setGame] = useState(createInitialState);
  const [movieName, setMovieName] = useState(DEFAULT_MOVIE_NAME);
  const [movieType, setMovieType] = useState<MovieType>('动作');
  const [movieTheme, setMovieTheme] = useState<MovieTheme>('热血');
  const [budgetLevel, setBudgetLevel] = useState<BudgetLevel>('低成本');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [activeModal, setActiveModal] = useState<ModalKey | null>(null);

  useEffect(() => {
    if (game.speed === 'paused') return;
    const daysPerSecond = game.speed === 'normal' ? 3 : 9;
    const timer = window.setInterval(
      () => setGame((current) => advanceDays(current, daysPerSecond)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [game.speed]);

  const office = getOffice(game.company);
  const playerMovies = game.movies.filter((movie) => movie.owner === 'player');
  const productionMovies = game.movies.filter((movie) => movie.owner === 'player' && movie.status === 'production');
  const releasedMovies = game.movies.filter((movie) => movie.status === 'released');
  const historicalRank = [...game.movies]
    .filter((movie) => movie.status === 'finished' || movie.totalBoxOffice > 0)
    .sort((a, b) => b.totalBoxOffice - a.totalBoxOffice)
    .slice(0, 10);
  const currentRank = [...releasedMovies].sort((a, b) => b.totalBoxOffice - a.totalBoxOffice);
  const idleEmployees = game.company.employees.filter((employee) => employee.status === 'idle');
  const canInvest = game.company.money >= 0;
  const matchMultiplier = getMatchMultiplier(movieType, movieTheme);

  const selectedEmployeeObjects = useMemo(
    () => game.company.employees.filter((employee) => selectedEmployees.includes(employee.id)),
    [game.company.employees, selectedEmployees],
  );

  const toggleEmployee = (employee: Employee) => {
    if (employee.status !== 'idle') return;
    setSelectedEmployees((current) =>
      current.includes(employee.id) ? current.filter((id) => id !== employee.id) : [...current, employee.id],
    );
  };

  const handleStartMovie = () => {
    setGame((current) =>
      startMovie(current, {
        name: movieName,
        type: movieType,
        theme: movieTheme,
        budgetLevel,
        employeeIds: selectedEmployees,
      }),
    );
    setMovieName(createDraftMovieName(movieType, movieTheme));
    setSelectedEmployees([]);
  };

  return (
    <main className="app-shell">
      <section className="stage-shell">
        <OfficeCanvas employees={game.company.employees} office={office} />
        <div className="scene-hud" aria-label="办公室内经营界面">
          <header className="scene-title-card">
            <p className="eyebrow">Movie Bazinga</p>
            <h1>{game.company.name}</h1>
            <span>{formatDate(game.date)}</span>
          </header>

          <section className="scene-stats">
            <StatCard label="资金" value={formatMoney(game.company.money)} tone={game.company.money < 0 ? 'danger' : 'good'} icon="money" />
            <StatCard label="知名度" value={Math.round(game.company.reputation).toString()} icon="reputation" />
            <StatCard label="办公室" value={`${office.name} Lv.${office.level}`} detail={`月租 ${formatMoney(office.rent)}`} icon="office" />
            <StatCard label="员工" value={`${game.company.employees.length}/${office.employeeLimit}`} detail="当前 / 上限" icon="team" />
            <StatCard label="制作中" value={`${productionMovies.length}/${office.productionLimit}`} detail="当前 / 上限" icon="production" />
            <StatCard label="上映中" value={releasedMovies.length.toString()} icon="release" />
          </section>

          <div className="scene-speed-card">
            <div className="speed-controls">
              {(['paused', 'normal', 'fast'] as const).map((speed) => (
                <button
                  className={game.speed === speed ? 'active' : ''}
                  key={speed}
                  onClick={() => setGame((current) => setSpeed(current, speed))}
                >
                  {speed === 'paused' ? '暂停' : speed === 'normal' ? '正常' : '快进'}
                </button>
              ))}
              <button onClick={() => setGame((current) => tickDay(current))}>推进 1 天</button>
            </div>
          </div>

          {!canInvest && (
            <section className="scene-alert">
              资金为负：暂时不能招聘、开拍或升级。已有电影会继续制作和上映。
            </section>
          )}

          <nav className="action-dock" aria-label="经营功能入口">
            <ActionButton label="招聘市场" detail={`${game.candidates.length} 位候选人`} onClick={() => setActiveModal('recruit')} />
            <ActionButton label="开拍电影" detail={`${idleEmployees.length} 位空闲员工`} onClick={() => setActiveModal('production')} />
            <ActionButton label="片单" detail={`${playerMovies.length} 部玩家电影`} onClick={() => setActiveModal('movies')} />
            <ActionButton label="团队" detail={`${game.company.employees.length} 名员工`} onClick={() => setActiveModal('team')} />
            <ActionButton label="票房榜" detail={`${currentRank.length} 部上映中`} onClick={() => setActiveModal('boxOffice')} />
            <ActionButton label="办公室" detail={`Lv.${office.level}`} onClick={() => setActiveModal('office')} />
            <ActionButton label="电影节" detail={`${game.festivalHistory.length} 年记录`} onClick={() => setActiveModal('festival')} />
            <ActionButton label="日志" detail={`${game.eventLog.length} 条事件`} onClick={() => setActiveModal('log')} />
          </nav>
        </div>
      </section>

      {activeModal && (
        <Modal title={MODAL_TITLES[activeModal]} onClose={() => setActiveModal(null)}>
          {activeModal === 'recruit' && (
            <div className="card-list modal-grid">
              {game.candidates.map((candidate) => (
                <article className="employee-card recruit-card" key={candidate.id}>
                  <CandidatePortrait employee={candidate} />
                  <div className="recruit-details">
                    <div className="card-title">
                      <h3>{candidate.name}</h3>
                      <span className={`badge rarity-${candidate.rarity}`}>{candidate.rarity}</span>
                    </div>
                    <p>年薪 {formatMoney(candidate.salary)} · 签约金 {formatMoney(candidate.salary * 0.5)} · 灵感率 {Math.round(candidate.inspirationRate * 100)}%</p>
                    <AbilityBars employee={candidate} />
                    <button
                      disabled={!canInvest || game.company.employees.length >= office.employeeLimit || game.company.money < candidate.salary * 0.5}
                      onClick={() => setGame((current) => recruitEmployee(current, candidate.id))}
                    >
                      招聘
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {activeModal === 'production' && (
            <>
              <div className="panel-heading compact-heading">
                <span className="hint">类型主题匹配：{getMatchHint(matchMultiplier)}</span>
              </div>
              <div className="form-grid">
                <label>
                  片名
                  <input value={movieName} onChange={(event) => setMovieName(event.target.value)} />
                </label>
                <label>
                  类型
                  <select value={movieType} onChange={(event) => setMovieType(event.target.value as MovieType)}>
                    {MOVIE_TYPES.map((type) => <option key={type}>{type}</option>)}
                  </select>
                </label>
                <label>
                  主题
                  <select value={movieTheme} onChange={(event) => setMovieTheme(event.target.value as MovieTheme)}>
                    {MOVIE_THEMES.map((theme) => <option key={theme}>{theme}</option>)}
                  </select>
                </label>
                <label>
                  预算
                  <select value={budgetLevel} onChange={(event) => setBudgetLevel(event.target.value as BudgetLevel)}>
                    {BUDGETS.map((budget) => (
                      <option key={budget.level} value={budget.level}>
                        {budget.level} · {formatMoney(budget.cost)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="selection-strip">
                {game.company.employees.length === 0 && <p className="empty">先招聘员工才能开拍。</p>}
                {game.company.employees.map((employee) => (
                  <button
                    key={employee.id}
                    className={selectedEmployees.includes(employee.id) ? 'employee-chip selected' : 'employee-chip'}
                    disabled={employee.status !== 'idle'}
                    onClick={() => toggleEmployee(employee)}
                  >
                    {employee.name} · {employee.status === 'idle' ? '空闲' : '制作中'}
                  </button>
                ))}
              </div>
              <button
                className="primary-action"
                disabled={!canInvest || selectedEmployeeObjects.length === 0 || idleEmployees.length === 0}
                onClick={handleStartMovie}
              >
                开拍电影
              </button>
            </>
          )}

          {activeModal === 'movies' && (
            <div className="movie-list">
              {playerMovies.length === 0 && <p className="empty">还没有玩家电影。招人后开拍第一部吧。</p>}
              {playerMovies.map((movie) => (
                <article className="movie-card" key={movie.id}>
                  <div className="card-title">
                    <h3>《{movie.name}》</h3>
                    <span className="badge">{statusLabel(movie.status)}</span>
                  </div>
                  <p>{movie.type} + {movie.theme} · {getMatchHint(movie.matchMultiplier)} · {movie.budgetLevel}</p>
                  <div className="progress-line">
                    <span style={{ width: `${movie.status === 'production' ? Math.min(100, ((game.date.absoluteDay - movie.startDay) / 365) * 100) : 100}%` }} />
                  </div>
                  <div className="mini-stats">
                    <span>质量 {movie.finalQuality ?? '-'}</span>
                    <span>{getQualityLabel(movie.finalQuality, movie.isCultHit)}</span>
                    <span>总票房 {formatMoney(movie.totalBoxOffice)}</span>
                    <span>上映周 {movie.releaseWeek}/8</span>
                  </div>
                  <MoviePointBars movie={movie} />
                  {movie.productionLogs.length > 0 && (
                    <div className="production-log-list">
                      {movie.productionLogs.slice(0, 3).map((log, index) => (
                        <p className="log-line" key={`${movie.id}-log-${index}`}>{log}</p>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {activeModal === 'team' && (
            <div className="card-list modal-grid">
              {game.company.employees.length === 0 && <p className="empty">团队还没人。</p>}
              {game.company.employees.map((employee) => (
                <article className="employee-card" key={employee.id}>
                  <div className="card-title">
                    <h3>{employee.name}</h3>
                    <span className={`badge rarity-${employee.rarity}`}>{employee.status === 'idle' ? employee.rarity : '制作中'}</span>
                  </div>
                  <p>年薪 {formatMoney(employee.salary)} · 灵感率 {Math.round(employee.inspirationRate * 100)}%</p>
                  <AbilityBars employee={employee} />
                  <button disabled={employee.status !== 'idle'} onClick={() => setGame((current) => fireEmployee(current, employee.id))}>解雇</button>
                </article>
              ))}
            </div>
          )}

          {activeModal === 'boxOffice' && (
            <div className="split-rank">
              <section>
                <h3>当前上映榜</h3>
                <RankList movies={currentRank} emptyText="暂无上映电影。" />
              </section>
              <section>
                <h3>历史票房榜</h3>
                <RankList movies={historicalRank} emptyText="还没有历史票房记录。" />
              </section>
            </div>
          )}

          {activeModal === 'office' && (
            <div className="office-list">
              {OFFICE_TIERS.map((tier) => (
                <button
                  key={tier.level}
                  className={tier.level === game.company.officeLevel ? 'tier active' : 'tier'}
                  disabled={!canInvest || game.company.reputation < tier.reputationRequired || game.company.employees.length > tier.employeeLimit}
                  onClick={() => setGame((current) => upgradeOffice(current, tier.level))}
                >
                  <strong>{tier.name}</strong>
                  <span>员工 {tier.employeeLimit} · 同开 {tier.productionLimit} · 解锁声望 {tier.reputationRequired}</span>
                </button>
              ))}
            </div>
          )}

          {activeModal === 'festival' && (
            game.festivalHistory.length === 0 ? (
              <p className="empty">每年 6 月 1 日举办，评选上一年已下映电影。</p>
            ) : (
              <div className="festival-list">
                {game.festivalHistory.map((festival) => (
                  <article key={festival.year}>
                    <strong>第 {festival.year} 年电影节</strong>
                    {festival.awards.map((award) => (
                      <p key={award.award}>{award.award}：《{award.movieName}》 · {award.companyName}</p>
                    ))}
                  </article>
                ))}
              </div>
            )
          )}

          {activeModal === 'log' && (
            <div className="event-log">
              {game.eventLog.map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}
            </div>
          )}
        </Modal>
      )}
    </main>
  );
}

function ActionButton({ label, detail, onClick }: { label: string; detail: string; onClick: () => void }) {
  return (
    <button className="action-button" onClick={onClick}>
      <strong>{label}</strong>
      <span>{detail}</span>
    </button>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-heading">
          <div>
            <p className="eyebrow">弹窗</p>
            <h2>{title}</h2>
          </div>
          <button onClick={onClose}>关闭</button>
        </div>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  tone,
  icon,
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: 'good' | 'danger';
  icon?: 'money' | 'reputation' | 'office' | 'team' | 'production' | 'release';
}) {
  return (
    <article className={`stat-card ${tone ?? ''} ${icon ? `stat-${icon}` : ''}`}>
      <i aria-hidden="true" />
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {detail && <small>{detail}</small>}
      </div>
    </article>
  );
}

function AbilityBars({ employee }: { employee: Employee }) {
  const abilities = [
    ['创意', employee.creativity],
    ['剧本', employee.script],
    ['特效', employee.vfx],
    ['剪辑', employee.editing],
    ['美工', employee.art],
  ] as const;

  return (
    <div className="ability-bars">
      {abilities.map(([label, value]) => (
        <div className="ability" key={label}>
          <span>{label}</span>
          <div><i style={{ width: `${value}%` }} /></div>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}

function CandidatePortrait({ employee }: { employee: Employee }) {
  const spriteClass = employee.rarity === '明星' ? 'candidate-star' : employee.rarity === '优秀' ? 'candidate-good' : 'candidate-normal';

  return (
    <div className={`candidate-portrait ${spriteClass}`} aria-label={`${employee.name} 的像素头像`}>
      <span className="candidate-sprite" />
      <strong>{employee.rarity}</strong>
    </div>
  );
}

function MoviePointBars({ movie }: { movie: Movie }) {
  const points = [
    ['创意', movie.creativityPoints],
    ['剧本', movie.scriptPoints],
    ['特效', movie.vfxPoints],
    ['剪辑', movie.editingPoints],
    ['美工', movie.artPoints],
  ] as const;
  const maxPoint = Math.max(100, ...points.map(([, value]) => value));

  return (
    <div className="movie-point-bars">
      <div className="point-heading">
        <strong>制作点数</strong>
        <span>合计 {Math.ceil(points.reduce((sum, [, value]) => sum + value, 0))}</span>
      </div>
      {points.map(([label, value]) => (
        <div className="movie-point" key={label}>
          <span>{label}</span>
          <div><i style={{ width: `${Math.min(100, (value / maxPoint) * 100)}%` }} /></div>
          <b>{Math.ceil(value)}</b>
        </div>
      ))}
    </div>
  );
}

function RankList({ movies, emptyText }: { movies: Array<{ id: string; name: string; companyName: string; type: string; totalBoxOffice: number; releaseWeek: number; isCultHit: boolean }>; emptyText: string }) {
  if (movies.length === 0) return <p className="empty">{emptyText}</p>;
  return (
    <div className="rank-list">
      {movies.map((movie, index) => (
        <article key={movie.id}>
          <strong>#{index + 1} 《{movie.name}》</strong>
          <span>{movie.companyName} · {movie.type} · {formatMoney(movie.totalBoxOffice)} · 第 {movie.releaseWeek} 周 {movie.isCultHit ? '· 冷门爆款' : ''}</span>
        </article>
      ))}
    </div>
  );
}

function statusLabel(status: string): string {
  if (status === 'production') return '制作中';
  if (status === 'released') return '上映中';
  if (status === 'finished') return '已下映';
  return '已排期';
}

function createDraftMovieName(type: MovieType, theme: MovieTheme): string {
  return `${theme}${type}`;
}

function advanceDays(state: GameState, days: number): GameState {
  let next = state;
  for (let day = 0; day < days; day += 1) {
    next = tickDay(next);
  }
  return next;
}
