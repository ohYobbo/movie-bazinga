export type Rarity = '普通' | '优秀' | '明星';
export type EmployeeStatus = 'idle' | 'working';
export type MovieStatus = 'scheduled' | 'production' | 'released' | 'finished';
export type MovieOwner = 'player' | 'ai';
export type Speed = 'paused' | 'normal' | 'fast';

export interface GameDate {
  year: number;
  month: number;
  day: number;
  absoluteDay: number;
}

export interface Employee {
  id: string;
  name: string;
  rarity: Rarity;
  salary: number;
  creativity: number;
  script: number;
  vfx: number;
  editing: number;
  art: number;
  inspirationRate: number;
  status: EmployeeStatus;
  assignedMovieId?: string;
}

export interface Movie {
  id: string;
  name: string;
  companyId: string;
  companyName: string;
  owner: MovieOwner;
  type: MovieType;
  theme: MovieTheme;
  budgetLevel: BudgetLevel;
  budgetCost: number;
  budgetMultiplier: number;
  status: MovieStatus;
  startDay: number;
  finishDay?: number;
  releaseDay?: number;
  scheduledReleaseDay?: number;
  releaseWeek: number;
  creativityPoints: number;
  scriptPoints: number;
  vfxPoints: number;
  editingPoints: number;
  artPoints: number;
  finalQuality?: number;
  matchMultiplier: number;
  isCultHit: boolean;
  cultHitMultiplier: number;
  totalBoxOffice: number;
  weeklyBoxOffice: number[];
  assignedEmployeeIds: string[];
  productionLogs: string[];
}

export interface Company {
  id: string;
  name: string;
  money: number;
  reputation: number;
  officeLevel: number;
  employees: Employee[];
}

export interface FestivalResult {
  year: number;
  awards: Array<{
    award: '最佳剧本' | '最佳特效' | '最佳美术' | '最佳电影';
    movieName: string;
    companyName: string;
    isPlayer: boolean;
  }>;
}

export interface GameState {
  date: GameDate;
  speed: Speed;
  company: Company;
  candidates: Employee[];
  movies: Movie[];
  eventLog: string[];
  festivalHistory: FestivalResult[];
  negativeMoneyDays: number;
  loanCount: number;
}

export interface OfficeTier {
  level: number;
  name: string;
  rent: number;
  employeeLimit: number;
  productionLimit: number;
  reputationRequired: number;
}

export const OFFICE_TIERS: OfficeTier[] = [
  { level: 1, name: '小办公室', rent: 20_000, employeeLimit: 3, productionLimit: 1, reputationRequired: 0 },
  { level: 2, name: '普通办公室', rent: 60_000, employeeLimit: 6, productionLimit: 2, reputationRequired: 100 },
  { level: 3, name: '创意工作室', rent: 150_000, employeeLimit: 10, productionLimit: 3, reputationRequired: 500 },
  { level: 4, name: '电影制作基地', rent: 400_000, employeeLimit: 16, productionLimit: 4, reputationRequired: 1500 },
  { level: 5, name: '影业总部', rent: 1_000_000, employeeLimit: 25, productionLimit: 6, reputationRequired: 4000 },
];

export const MOVIE_TYPES = ['爱情', '科幻', '恐怖', '动作', '温情', '喜剧', '战争', '动画'] as const;
export type MovieType = (typeof MOVIE_TYPES)[number];

export const MOVIE_THEMES = ['复古', '血腥', '黑暗', '浪漫', '荒诞', '热血', '压抑', '治愈'] as const;
export type MovieTheme = (typeof MOVIE_THEMES)[number];

export const BUDGETS = [
  { level: '低成本', cost: 200_000, multiplier: 1 },
  { level: '标准制作', cost: 600_000, multiplier: 1.08 },
  { level: '大制作', cost: 1_500_000, multiplier: 1.18 },
] as const;
export type BudgetLevel = (typeof BUDGETS)[number]['level'];

const AI_COMPANIES: Array<{ id: string; name: string; preferences: MovieType[] }> = [
  { id: 'ai-1', name: '华不纳', preferences: ['动作', '战争'] },
  { id: 'ai-2', name: '派大蒙', preferences: ['科幻', '动作'] },
  { id: 'ai-3', name: '迪土尼', preferences: ['动画', '温情'] },
  { id: 'ai-4', name: '米低梅', preferences: ['爱情', '温情'] },
  { id: 'ai-5', name: '哥伦迪亚', preferences: ['喜剧', '爱情'] },
  { id: 'ai-6', name: '豹门', preferences: ['恐怖', '动作'] },
];

const MATCH_OVERRIDES = new Map<string, number>([
  ['动作|热血', 1.25],
  ['爱情|浪漫', 1.25],
  ['恐怖|血腥', 1.2],
  ['温情|治愈', 1.25],
  ['喜剧|荒诞', 1.2],
  ['战争|压抑', 1.15],
  ['动画|治愈', 1.15],
  ['温情|血腥', 0.75],
  ['喜剧|压抑', 0.85],
  ['爱情|血腥', 0.8],
  ['动画|黑暗', 0.85],
  ['科幻|浪漫', 0.9],
]);

const FIRST_NAMES = ['林', '陈', '周', '顾', '沈', '许', '陆', '方', '宋', '秦', '叶', '韩'];
const LAST_NAMES = ['小墨', '阿剪', '星河', '南风', '山海', '若光', '奇点', '白鹿', '银幕', '青空'];
const MOVIE_PREFIX = ['午夜', '银河', '夏日', '像素', '逆光', '最后的', '疯狂', '无声', '热血', '霓虹'];
const MOVIE_SUFFIX = ['计划', '旅人', '片场', '回声', '梦境', '战线', '情书', '迷城', '喜剧', '传说'];

export function createInitialState(): GameState {
  const base: GameState = {
    date: { year: 1, month: 1, day: 1, absoluteDay: 1 },
    speed: 'paused',
    company: {
      id: 'player',
      name: '巴赞影业',
      money: 1_000_000,
      reputation: 0,
      officeLevel: 1,
      employees: [],
    },
    candidates: [],
    movies: [],
    eventLog: [],
    festivalHistory: [],
    negativeMoneyDays: 0,
    loanCount: 0,
  };

  const withCandidates = refreshCandidates(base);
  return generateAiMoviesForYear(addLog(withCandidates, '公司成立了。先招聘员工，再开拍第一部电影。'), 1);
}

export function getOffice(company: Company): OfficeTier {
  return OFFICE_TIERS.find((office) => office.level === company.officeLevel) ?? OFFICE_TIERS[0];
}

export function getBudget(level: BudgetLevel) {
  return BUDGETS.find((budget) => budget.level === level) ?? BUDGETS[0];
}

export function getMatchMultiplier(type: MovieType, theme: MovieTheme): number {
  const override = MATCH_OVERRIDES.get(`${type}|${theme}`);
  if (override !== undefined) return override;

  const seed = [...`${type}${theme}`].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return round(0.9 + (seed % 21) / 100);
}

export function getMatchHint(multiplier: number): string {
  if (multiplier >= 1.15) return '非常契合';
  if (multiplier >= 1) return '比较契合';
  if (multiplier >= 0.9) return '有些普通';
  if (multiplier >= 0.8) return '有点奇怪';
  return '非常冷门';
}

export function getQualityLabel(quality?: number, isCultHit = false): string {
  if (!quality) return '制作中';
  const base = quality <= 30 ? '灾难烂片' : quality <= 50 ? '平庸之作' : quality <= 70 ? '合格电影' : quality <= 85 ? '佳作' : '神作';
  return isCultHit ? `${base} · 冷门爆款` : base;
}

export function setSpeed(state: GameState, speed: Speed): GameState {
  return { ...state, speed };
}

export function recruitEmployee(state: GameState, employeeId: string): GameState {
  const employee = state.candidates.find((candidate) => candidate.id === employeeId);
  if (!employee) return state;

  const office = getOffice(state.company);
  const signingFee = Math.round(employee.salary * 0.5);
  if (state.company.money < signingFee) return addLog(state, '资金不足，无法支付签约金。');
  if (state.company.employees.length >= office.employeeLimit) return addLog(state, '办公室坐不下更多员工了。');

  return {
    ...state,
    company: {
      ...state.company,
      money: state.company.money - signingFee,
      employees: [...state.company.employees, { ...employee, status: 'idle' }],
    },
    candidates: state.candidates.filter((candidate) => candidate.id !== employeeId),
    eventLog: [`招聘了 ${employee.rarity}员工 ${employee.name}，支付签约金 ${formatMoney(signingFee)}。`, ...state.eventLog].slice(0, 80),
  };
}

export function fireEmployee(state: GameState, employeeId: string): GameState {
  const employee = state.company.employees.find((item) => item.id === employeeId);
  if (!employee || employee.status === 'working') return state;
  return {
    ...state,
    company: {
      ...state.company,
      employees: state.company.employees.filter((item) => item.id !== employeeId),
    },
    eventLog: [`${employee.name} 离开了公司。`, ...state.eventLog].slice(0, 80),
  };
}

export function startMovie(
  state: GameState,
  payload: {
    name: string;
    type: MovieType;
    theme: MovieTheme;
    budgetLevel: BudgetLevel;
    employeeIds: string[];
  },
): GameState {
  const name = payload.name.trim();
  const selectedEmployees = state.company.employees.filter((employee) => payload.employeeIds.includes(employee.id) && employee.status === 'idle');
  const office = getOffice(state.company);
  const activeProductions = state.movies.filter((movie) => movie.owner === 'player' && movie.status === 'production').length;
  const budget = getBudget(payload.budgetLevel);

  if (!name) return addLog(state, '电影需要一个片名。');
  if (state.company.money < 0) return addLog(state, '资金为负时不能开拍新电影。');
  if (state.company.money < budget.cost) return addLog(state, '资金不足，无法支付制作预算。');
  if (selectedEmployees.length === 0) return addLog(state, '至少需要分配 1 名空闲员工。');
  if (activeProductions >= office.productionLimit) return addLog(state, '当前办公室的同时制作电影数量已满。');

  const movie: Movie = {
    id: createId('movie'),
    name,
    companyId: state.company.id,
    companyName: state.company.name,
    owner: 'player',
    type: payload.type,
    theme: payload.theme,
    budgetLevel: budget.level,
    budgetCost: budget.cost,
    budgetMultiplier: budget.multiplier,
    status: 'production',
    startDay: state.date.absoluteDay,
    releaseWeek: 0,
    creativityPoints: 0,
    scriptPoints: 0,
    vfxPoints: 0,
    editingPoints: 0,
    artPoints: 0,
    finalQuality: undefined,
    matchMultiplier: getMatchMultiplier(payload.type, payload.theme),
    isCultHit: false,
    cultHitMultiplier: 1,
    totalBoxOffice: 0,
    weeklyBoxOffice: [],
    assignedEmployeeIds: selectedEmployees.map((employee) => employee.id),
    productionLogs: [],
  };

  return {
    ...state,
    company: {
      ...state.company,
      money: state.company.money - budget.cost,
      employees: state.company.employees.map((employee) =>
        movie.assignedEmployeeIds.includes(employee.id)
          ? { ...employee, status: 'working', assignedMovieId: movie.id }
          : employee,
      ),
    },
    movies: [...state.movies, movie],
    eventLog: [`《${movie.name}》开拍，类型 ${movie.type}，主题 ${movie.theme}，预算 ${movie.budgetLevel}。`, ...state.eventLog].slice(0, 80),
  };
}

export function upgradeOffice(state: GameState, level: number): GameState {
  const target = OFFICE_TIERS.find((office) => office.level === level);
  if (!target) return state;
  if (target.level === state.company.officeLevel) return state;
  if (state.company.money < 0) return addLog(state, '资金为负时不能升级办公室。');
  if (state.company.reputation < target.reputationRequired) return addLog(state, `${target.name} 需要知名度 ${target.reputationRequired}。`);
  if (state.company.employees.length > target.employeeLimit) return addLog(state, '当前员工数量超过目标办公室上限。');
  return {
    ...state,
    company: { ...state.company, officeLevel: target.level },
    eventLog: [`办公室升级为 ${target.name}。`, ...state.eventLog].slice(0, 80),
  };
}

export function tickDay(state: GameState): GameState {
  let next = { ...state, date: advanceDate(state.date) };
  next = activateScheduledAiMovies(next);
  next = processMonthlyCosts(next);
  next = processProductions(next);
  next = processReleases(next);
  next = processFestival(next);
  next = processAnnualAiSchedule(next);
  next = processReliefLoan(next);
  return next;
}

export function formatMoney(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs >= 100_000_000) return `${sign}${round(abs / 100_000_000)}亿`;
  if (abs >= 10_000) return `${sign}${round(abs / 10_000)}万`;
  return `${sign}${Math.round(abs)}`;
}

export function formatDate(date: GameDate): string {
  return `第 ${date.year} 年 ${date.month} 月 ${date.day} 日`;
}

function processMonthlyCosts(state: GameState): GameState {
  if (state.date.day !== 1) return state;

  const office = getOffice(state.company);
  const payroll = state.company.employees.reduce((sum, employee) => sum + Math.round(employee.salary / 12), 0);
  const cost = office.rent + payroll;
  const paid = {
    ...state,
    company: { ...state.company, money: state.company.money - cost },
  };

  return addLog(refreshCandidates(paid), `月初支出 ${formatMoney(cost)}：办公室租金 ${formatMoney(office.rent)}，工资 ${formatMoney(payroll)}。`);
}

function processProductions(state: GameState): GameState {
  let next = state;

  for (const movie of next.movies) {
    if (movie.status !== 'production') continue;
    const elapsed = next.date.absoluteDay - movie.startDay;
    if (elapsed > 0 && elapsed % 90 === 0) {
      next = contributeToMovie(next, movie.id);
    }
    if (elapsed >= 365) {
      next = finishMovie(next, movie.id);
    }
  }

  return next;
}

function contributeToMovie(state: GameState, movieId: string): GameState {
  const movie = state.movies.find((item) => item.id === movieId);
  if (!movie) return state;

  const assignedEmployees = state.company.employees.filter((employee) => movie.assignedEmployeeIds.includes(employee.id));
  let updatedMovie = { ...movie, productionLogs: [...movie.productionLogs] };

  for (const employee of assignedEmployees) {
    const employeeTotal = employee.creativity + employee.script + employee.vfx + employee.editing + employee.art;
    const baseContribution = Math.max(1, employeeTotal / 10 + randomBetween(-10, 10));
    const inspired = Math.random() < employee.inspirationRate;
    const finalContribution = Math.ceil(inspired ? baseContribution * randomBetween(2, 4) : baseContribution);
    const creativityGain = Math.ceil((finalContribution * employee.creativity) / employeeTotal);
    const scriptGain = Math.ceil((finalContribution * employee.script) / employeeTotal);
    const vfxGain = Math.ceil((finalContribution * employee.vfx) / employeeTotal);
    const editingGain = Math.ceil((finalContribution * employee.editing) / employeeTotal);
    const artGain = Math.ceil((finalContribution * employee.art) / employeeTotal);
    updatedMovie = {
      ...updatedMovie,
      creativityPoints: updatedMovie.creativityPoints + creativityGain,
      scriptPoints: updatedMovie.scriptPoints + scriptGain,
      vfxPoints: updatedMovie.vfxPoints + vfxGain,
      editingPoints: updatedMovie.editingPoints + editingGain,
      artPoints: updatedMovie.artPoints + artGain,
      productionLogs: [
        `${employee.name} 为《${movie.name}》贡献了 ${finalContribution} 点${inspired ? '，灵感爆发！' : '。'}`,
        ...updatedMovie.productionLogs,
      ].slice(0, 10),
    };
  }

  return {
    ...state,
    movies: state.movies.map((item) => (item.id === movieId ? updatedMovie : item)),
    eventLog: [`《${movie.name}》完成了一轮制作贡献。`, ...state.eventLog].slice(0, 80),
  };
}

function finishMovie(state: GameState, movieId: string): GameState {
  const movie = state.movies.find((item) => item.id === movieId);
  if (!movie) return state;

  const baseQuality =
    movie.creativityPoints * 0.2 +
    movie.scriptPoints * 0.25 +
    movie.vfxPoints * 0.2 +
    movie.editingPoints * 0.15 +
    movie.artPoints * 0.2;
  const finalQuality = clamp(baseQuality * movie.matchMultiplier * movie.budgetMultiplier * randomBetween(0.9, 1.1), 1, 100);
  const cultChance = movie.matchMultiplier < 0.9 && finalQuality >= 75
    ? clamp((finalQuality - 75) * 0.015 + (0.9 - movie.matchMultiplier) * 0.8, 0, 0.35)
    : 0;
  const isCultHit = Math.random() < cultChance;
  const updatedMovie: Movie = {
    ...movie,
    status: 'released',
    finishDay: state.date.absoluteDay,
    releaseDay: state.date.absoluteDay,
    finalQuality: round(finalQuality),
    isCultHit,
    cultHitMultiplier: isCultHit ? randomBetween(1.5, 2.5) : 1,
  };

  const employees = state.company.employees.map((employee) =>
    movie.assignedEmployeeIds.includes(employee.id)
      ? { ...employee, status: 'idle' as EmployeeStatus, assignedMovieId: undefined }
      : employee,
  );

  return {
    ...state,
    company: { ...state.company, employees },
    movies: state.movies.map((item) => (item.id === movieId ? updatedMovie : item)),
    eventLog: [
      `《${movie.name}》完成并自动上映，质量 ${round(finalQuality)}（${getQualityLabel(finalQuality, false)}）。`,
      ...state.eventLog,
    ].slice(0, 80),
  };
}

function processReleases(state: GameState): GameState {
  let next = state;
  for (const movie of next.movies) {
    if (movie.status !== 'released' || movie.releaseDay === undefined) continue;
    const elapsed = next.date.absoluteDay - movie.releaseDay;
    if (elapsed >= movie.releaseWeek * 7 && movie.releaseWeek < 8) {
      next = settleReleaseWeek(next, movie.id);
    }
  }
  return next;
}

function settleReleaseWeek(state: GameState, movieId: string): GameState {
  const movie = state.movies.find((item) => item.id === movieId);
  if (!movie || !movie.finalQuality) return state;

  const weeklyBoxOffice = calculateWeeklyBoxOffice(state, movie);
  const releaseWeek = movie.releaseWeek + 1;
  const totalBoxOffice = movie.totalBoxOffice + weeklyBoxOffice;
  const status: MovieStatus = releaseWeek >= 8 ? 'finished' : 'released';
  const updatedMovie: Movie = {
    ...movie,
    releaseWeek,
    status,
    totalBoxOffice,
    weeklyBoxOffice: [...movie.weeklyBoxOffice, weeklyBoxOffice],
  };

  let company = state.company;
  const messages = [`《${movie.name}》第 ${releaseWeek} 周票房 ${formatMoney(weeklyBoxOffice)}。`];
  if (movie.owner === 'player') {
    company = { ...company, money: company.money + Math.round(weeklyBoxOffice * 0.5) };
  }

  if (releaseWeek === 1 && movie.isCultHit) {
    messages.unshift(`观众被这部奇怪的电影迷住了！《${movie.name}》成为冷门爆款！`);
  }

  if (status === 'finished') {
    messages.unshift(`《${movie.name}》下映，总票房 ${formatMoney(totalBoxOffice)}。`);
    if (movie.owner === 'player') {
      let reputationGain = totalBoxOffice / 500_000;
      if (movie.finalQuality >= 85) reputationGain += 20;
      if (movie.isCultHit) reputationGain += 50;
      company = { ...company, reputation: company.reputation + Math.round(reputationGain) };
      messages.unshift(`公司知名度提升 ${Math.round(reputationGain)}。`);
    }
  }

  return {
    ...state,
    company,
    movies: state.movies.map((item) => (item.id === movieId ? updatedMovie : item)),
    eventLog: [...messages, ...state.eventLog].slice(0, 80),
  };
}

function calculateWeeklyBoxOffice(state: GameState, movie: Movie): number {
  if (!movie.finalQuality) return 0;
  if (movie.releaseWeek === 0) {
    const competitionMultiplier = calculateCompetitionMultiplier(state, movie);
    return Math.round(
      300_000 *
        (0.5 + movie.finalQuality / 50) *
        (1 + (movie.owner === 'player' ? state.company.reputation : randomBetween(0, 3000)) / 3000) *
        movie.budgetMultiplier *
        randomBetween(0.8, 1.2) *
        competitionMultiplier *
        movie.cultHitMultiplier,
    );
  }

  const previousWeek = movie.weeklyBoxOffice[movie.weeklyBoxOffice.length - 1] ?? 0;
  const retentionRate = clamp(
    0.45 + movie.finalQuality / 250 + (movie.matchMultiplier - 1) * 0.15 + (movie.isCultHit ? 0.1 : 0),
    0.35,
    0.8,
  );
  return Math.round(previousWeek * retentionRate);
}

function calculateCompetitionMultiplier(state: GameState, movie: Movie): number {
  if (movie.owner !== 'player') return randomBetween(0.75, 1);
  const sameWindow = state.movies.filter(
    (item) =>
      item.owner === 'ai' &&
      item.status === 'released' &&
      item.releaseDay !== undefined &&
      Math.abs(item.releaseDay - (movie.releaseDay ?? state.date.absoluteDay)) <= 7,
  );

  const penalty = sameWindow.reduce((sum, item) => sum + 0.05 + (item.type === movie.type ? 0.1 : 0), 0);
  return clamp(1 - penalty, 0.75, 1);
}

function activateScheduledAiMovies(state: GameState): GameState {
  const movies = state.movies.map((movie) => {
    if (movie.status !== 'scheduled' || movie.scheduledReleaseDay !== state.date.absoluteDay) return movie;
    return { ...movie, status: 'released' as MovieStatus, releaseDay: state.date.absoluteDay };
  });

  const activated = movies.filter((movie) => movie.status === 'released' && movie.releaseDay === state.date.absoluteDay && movie.owner === 'ai');
  if (activated.length === 0) return { ...state, movies };
  return {
    ...state,
    movies,
    eventLog: [`本周有 ${activated.length} 部竞争公司电影上映。`, ...state.eventLog].slice(0, 80),
  };
}

function processFestival(state: GameState): GameState {
  if (state.date.month !== 6 || state.date.day !== 1) return state;

  const candidates = state.movies.filter(
    (movie) => movie.status === 'finished' && movie.releaseDay !== undefined && dayToYear(movie.releaseDay) === state.date.year - 1,
  );
  if (candidates.length === 0) return addLog(state, '电影节举办了，但上一年没有符合条件的影片。');

  const awards: FestivalResult['awards'] = [
    makeAward('最佳剧本', candidates, (movie) => movie.scriptPoints),
    makeAward('最佳特效', candidates, (movie) => movie.vfxPoints),
    makeAward('最佳美术', candidates, (movie) => movie.artPoints),
    makeAward('最佳电影', candidates, (movie) => movie.finalQuality ?? 0),
  ];

  let company = state.company;
  for (const award of awards) {
    if (!award.isPlayer) continue;
    const isBestMovie = award.award === '最佳电影';
    company = {
      ...company,
      reputation: company.reputation + (isBestMovie ? 150 : 50),
      money: company.money + (isBestMovie ? 500_000 : 100_000),
    };
  }

  const playerWins = awards.filter((award) => award.isPlayer).length;
  return {
    ...state,
    company,
    festivalHistory: [{ year: state.date.year, awards }, ...state.festivalHistory],
    eventLog: [`第 ${state.date.year} 年电影节落幕，玩家公司获得 ${playerWins} 个奖项。`, ...state.eventLog].slice(0, 80),
  };
}

function processAnnualAiSchedule(state: GameState): GameState {
  if (state.date.month !== 1 || state.date.day !== 1 || state.date.absoluteDay === 1) return state;
  return generateAiMoviesForYear(addLog(state, '竞争公司公布了今年的新片档期。'), state.date.year);
}

function processReliefLoan(state: GameState): GameState {
  const negativeMoneyDays = state.company.money < 0 ? state.negativeMoneyDays + 1 : 0;
  if (negativeMoneyDays < 90 || state.loanCount >= 3) return { ...state, negativeMoneyDays };

  return {
    ...state,
    negativeMoneyDays: 0,
    loanCount: state.loanCount + 1,
    company: {
      ...state.company,
      money: state.company.money + 500_000,
      reputation: Math.max(0, state.company.reputation - 20),
    },
    eventLog: ['资金连续为负，公司获得救济贷款 50 万，知名度下降 20。', ...state.eventLog].slice(0, 80),
  };
}

function generateAiMoviesForYear(state: GameState, year: number): GameState {
  const yearStartDay = (year - 1) * 360 + 1;
  const aiMovies = AI_COMPANIES.flatMap((company) =>
    [0, 1].map((index) => {
      const type = randomItem(company.preferences);
      const theme = randomItem(MOVIE_THEMES);
      const budget = randomItem(BUDGETS);
      const finalQuality = randomBetween(40, 90);
      const matchMultiplier = getMatchMultiplier(type, theme);
      const isCultHit = matchMultiplier < 0.9 && finalQuality >= 75 && Math.random() < clamp((finalQuality - 75) * 0.015 + (0.9 - matchMultiplier) * 0.8, 0, 0.35);
      const scheduledReleaseDay = yearStartDay + randomInt(20 + index * 150, 170 + index * 170);
      return {
        id: createId('ai-movie'),
        name: createMovieName(),
        companyId: company.id,
        companyName: company.name,
        owner: 'ai' as MovieOwner,
        type,
        theme,
        budgetLevel: budget.level,
        budgetCost: budget.cost,
        budgetMultiplier: budget.multiplier,
        status: scheduledReleaseDay <= state.date.absoluteDay ? 'released' as MovieStatus : 'scheduled' as MovieStatus,
        startDay: scheduledReleaseDay - 365,
        finishDay: scheduledReleaseDay,
        releaseDay: scheduledReleaseDay <= state.date.absoluteDay ? state.date.absoluteDay : undefined,
        scheduledReleaseDay,
        releaseWeek: 0,
        creativityPoints: randomBetween(20, 120),
        scriptPoints: randomBetween(20, 120),
        vfxPoints: randomBetween(20, 120),
        editingPoints: randomBetween(20, 120),
        artPoints: randomBetween(20, 120),
        finalQuality: round(finalQuality),
        matchMultiplier,
        isCultHit,
        cultHitMultiplier: isCultHit ? randomBetween(1.5, 2.5) : 1,
        totalBoxOffice: 0,
        weeklyBoxOffice: [],
        assignedEmployeeIds: [],
        productionLogs: [],
      } satisfies Movie;
    }),
  );

  return { ...state, movies: [...state.movies, ...aiMovies] };
}

function refreshCandidates(state: GameState): GameState {
  return {
    ...state,
    candidates: Array.from({ length: 3 }, () => createCandidate(state.company.reputation)),
  };
}

function createCandidate(reputation: number): Employee {
  const rarity = rollRarity(reputation);
  const params = rarity === '明星'
    ? { salary: [500_000, 1_500_000], ability: [50, 95], inspiration: [0.08, 0.15] }
    : rarity === '优秀'
      ? { salary: [150_000, 500_000], ability: [30, 75], inspiration: [0.05, 0.1] }
      : { salary: [50_000, 150_000], ability: [10, 50], inspiration: [0.03, 0.06] };

  return {
    id: createId('employee'),
    name: `${randomItem(FIRST_NAMES)}${randomItem(LAST_NAMES)}`,
    rarity,
    salary: randomInt(params.salary[0], params.salary[1]),
    creativity: randomInt(params.ability[0], params.ability[1]),
    script: randomInt(params.ability[0], params.ability[1]),
    vfx: randomInt(params.ability[0], params.ability[1]),
    editing: randomInt(params.ability[0], params.ability[1]),
    art: randomInt(params.ability[0], params.ability[1]),
    inspirationRate: round(randomBetween(params.inspiration[0], params.inspiration[1])),
    status: 'idle',
  };
}

function rollRarity(reputation: number): Rarity {
  const roll = Math.random();
  if (reputation >= 1500) return roll < 0.35 ? '普通' : roll < 0.9 ? '优秀' : '明星';
  if (reputation >= 500) return roll < 0.55 ? '普通' : roll < 0.95 ? '优秀' : '明星';
  if (reputation >= 100) return roll < 0.75 ? '普通' : roll < 0.98 ? '优秀' : '明星';
  return roll < 0.9 ? '普通' : '优秀';
}

function makeAward(
  award: FestivalResult['awards'][number]['award'],
  movies: Movie[],
  score: (movie: Movie) => number,
): FestivalResult['awards'][number] {
  const winner = [...movies].sort((a, b) => score(b) - score(a))[0];
  return {
    award,
    movieName: winner.name,
    companyName: winner.companyName,
    isPlayer: winner.owner === 'player',
  };
}

function advanceDate(date: GameDate): GameDate {
  const nextDay = date.day + 1;
  if (nextDay <= 30) return { ...date, day: nextDay, absoluteDay: date.absoluteDay + 1 };
  const nextMonth = date.month + 1;
  if (nextMonth <= 12) return { year: date.year, month: nextMonth, day: 1, absoluteDay: date.absoluteDay + 1 };
  return { year: date.year + 1, month: 1, day: 1, absoluteDay: date.absoluteDay + 1 };
}

function dayToYear(day: number): number {
  return Math.floor((day - 1) / 360) + 1;
}

function createMovieName(): string {
  return `${randomItem(MOVIE_PREFIX)}${randomItem(MOVIE_SUFFIX)}`;
}

function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function addLog(state: GameState, message: string): GameState {
  return { ...state, eventLog: [message, ...state.eventLog].slice(0, 80) };
}

function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomBetween(min, max + 1));
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
